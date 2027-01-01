// I controlli delle figure di « Grandezze e misure ».
//
// Qui si controlla la cosa che in questo capitolo fa sbagliare di più: i
// salti delle scale. Dieci per le lunghezze, cento per le superfici, mille
// per i volumi, sessanta per il tempo. Se un disegno dice un salto e la
// lezione ne dice un altro, è qui che salta fuori.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const M = require(path.join(dir, 'geometry', 'misure.js'));
require(path.join(dir, 'geometry', 'figureMisure.js'));
// I controlli di impaginazione più sotto valgono per OGNI figura di
// matematica, non solo per quelle delle misure: si caricano quindi tutti i
// cataloghi. Prima di questa riga le figure degli altri blocchi passavano
// senza essere controllate, perché questo processo non le conosceva.
require(path.join(dir, 'geometry', 'figureSvg.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

// La scritta come la disegna Figura.tsx: con una chiave e dei numeri insieme
// diventa « numeri parola » (« 300 · 30 : 100 = 90 studenti in bici »). Prima
// i controlli misuravano solo una delle due parti, e la scritta sembrava più
// corta di com'è.
const scritta = (q, lang = 'it') => {
  const parola = q.chiave ? (DICT[lang][q.chiave] ?? '') : '';
  if (q.testo && q.testo.length) return parola ? `${q.testo} ${parola}` : q.testo;
  return parola;
};

// Quali figure passano dai controlli di impaginazione qui sotto: quelle di
// matematica e, da quando ci sono, quelle di geografia, di storia e di
// informatica. Le regole sono le stesse (scritte che non si accavallano, che
// stanno nel riquadro in tutte le lingue, che non finiscono sotto una forma
// piena), quindi le stesse prove valgono per tutte e quattro.
// La figura della velocità di reazione è nata dopo la regola del centro, e
// passa dagli stessi controlli (le altre figure di chimica no: vedi CLAUDE.md).
// Lo stesso vale per le figure degli elementi (chi-el-…), nate con la regola.
const controllata = (n) => n.startsWith('mat-') || n.startsWith('gfa-') || n.startsWith('sto-') || n.startsWith('inf-') || n.startsWith('sci-') || n.startsWith('eco-') || n.startsWith('civ-') || n.startsWith('mus-') || n.startsWith('chi-el-') || n.startsWith('es-chi-el-') || n === 'chi-velocita' || n.startsWith('fis-p1-') || n.startsWith('es-fis-p1-') || n.startsWith('fis-p2-') || n.startsWith('es-fis-p2-') || n.startsWith('fis-p3-') || n.startsWith('es-fis-p3-') || n.startsWith('fis-p4-') || n.startsWith('es-fis-p4-') || n.startsWith('fis-p5-') || n.startsWith('es-fis-p5-') || n.startsWith('fis-p6-') || n.startsWith('es-fis-p6-') || n.startsWith('fis-p7-') || n.startsWith('es-fis-p7-') || n.startsWith('fis-p8-') || n.startsWith('es-fis-p8-') || n.startsWith('fis-p9-') || n.startsWith('es-fis-p9-') || n.startsWith('fis-p10-') || n.startsWith('es-fis-p10-') || n.startsWith('fis-p11-') || n.startsWith('es-fis-p11-');

const prims = (nome) => {
  const f = F.figura(nome);
  assert.ok(f, `manca la figura ${nome}`);
  return F.espandi(f.prims);
};
const largo = (q) => Math.max(...q.punti.map((p) => p.x)) - Math.min(...q.punti.map((p) => p.x));

// ---------------------------------------------------------------------------
// Gli attrezzi
// ---------------------------------------------------------------------------

test('la scala delle unità scrive il salto che corrisponde al fattore', () => {
  // Dal chilometro al metro sono tre gradini: con fattore 10 fanno mille.
  const p = F.espandi(M.scalaUnita(0, 100, 300, ['km', 'hm', 'dam', 'm', 'dm'], {
    fattore: 10, salto: ['km', 'm'],
  }));
  const scritte = p.filter((q) => q.t === 'testo').map((q) => q.testo);
  assert.ok(scritte.includes('3 gradini: × 1000'), `il salto dice ${scritte.find((s) => s.includes('gradin'))}`);
  assert.ok(scritte.includes('× 10'), 'manca il fattore in discesa');
  assert.ok(scritte.includes(': 10'), 'manca il fattore in salita');

  // Con fattore 100 lo stesso salto di tre gradini vale un milione.
  const q = F.espandi(M.scalaUnita(0, 100, 300, ['km²', 'hm²', 'dam²', 'm²'], {
    fattore: 100, salto: ['km²', 'm²'],
  }));
  const s2 = q.filter((x) => x.t === 'testo').map((x) => x.testo);
  assert.ok(s2.includes('3 gradini: × 1000000'), `con fattore 100 il salto dice ${s2.find((s) => s.includes('gradin'))}`);

  // E in salita il verso si rovescia.
  const r = F.espandi(M.scalaUnita(0, 100, 300, ['km', 'hm', 'dam', 'm'], {
    fattore: 10, salto: ['m', 'km'],
  }));
  const s3 = r.filter((x) => x.t === 'testo').map((x) => x.testo);
  assert.ok(s3.includes('3 gradini: : 1000'), 'salendo si divide, non si moltiplica');
});

test('una scala senza senso viene rifiutata', () => {
  assert.throws(() => M.scalaUnita(0, 0, 100, ['m'], { fattore: 10 }), /almeno due/);
  assert.throws(() => M.scalaUnita(0, 0, 100, ['m', 'dm'], { fattore: 1 }), /almeno 2/);
  assert.throws(() => M.scalaUnita(0, 0, 100, ['m', 'dm'], { fattore: 10, salto: ['m', 'km'] }), /non sono nella scala/);
  assert.throws(() => M.quadratoDiviso(0, 0, 100, 2.5), /numeri interi/);
  assert.throws(() => M.cuboDiviso(0, 0, 100, 0), /numeri interi/);
  assert.throws(() => M.orologio({ x: 0, y: 0 }, 50, 1, 60), /minuti/);
  assert.throws(() => M.goniometro({ x: 0, y: 0 }, 50, { angolo: 200 }), /da 0 a 180/);
  assert.throws(() => M.righello(0, 0, 100, 10, 0, 10, 0), /positiva/);
  assert.throws(() => M.righello(0, 0, 100, 10, 10, 10, 1), /minore/);
});

test('le lancette dell orologio seguono l ora chiesta', () => {
  // A mezzogiorno in punto le due lancette stanno insieme, verso l alto.
  const mezzodi = F.espandi(M.orologio({ x: 100, y: 100 }, 60, 12, 0));
  const lanc = (p) => p.filter((q) => q.t === 'linea' && (q.tinta === 'rosso' || q.tinta === 'blu'));
  const [ore12, min12] = lanc(mezzodi).sort((a, b) => (a.tinta === 'rosso' ? -1 : 1));
  assert.ok(ore12.a.y < 100 && Math.abs(ore12.a.x - 100) < 0.01, 'a mezzogiorno la lancetta delle ore punta in alto');
  assert.ok(min12.a.y < 100 && Math.abs(min12.a.x - 100) < 0.01, 'a mezzogiorno la lancetta dei minuti punta in alto');

  // Alle 3 e mezza i minuti puntano in basso e le ore stanno fra il 3 e il 4.
  const tre30 = F.espandi(M.orologio({ x: 100, y: 100 }, 60, 3, 30));
  const [ore, minuti] = lanc(tre30).sort((a, b) => (a.tinta === 'rosso' ? -1 : 1));
  assert.ok(minuti.a.y > 100 && Math.abs(minuti.a.x - 100) < 0.01, 'alle e mezza i minuti puntano in basso');
  assert.ok(ore.a.x > 100 && ore.a.y > 100, 'alle 3 e mezza le ore stanno fra il 3 e il 4, cioè in basso a destra');

  // E un ora e mezza: la lancetta delle ore è a metà fra l 1 e il 2, non sull 1.
  const unoMezzo = F.espandi(M.orologio({ x: 100, y: 100 }, 60, 1, 30));
  const oreUno = lanc(unoMezzo).find((q) => q.tinta === 'rosso');
  const unoPreciso = F.espandi(M.orologio({ x: 100, y: 100 }, 60, 1, 0));
  const oreUnoPreciso = lanc(unoPreciso).find((q) => q.tinta === 'rosso');
  assert.ok(
    oreUno.a.y > oreUnoPreciso.a.y,
    'con i minuti la lancetta delle ore deve essersi mossa, come in un orologio vero',
  );
});

test('il goniometro disegna l angolo dei gradi chiesti', () => {
  for (const g of [30, 60, 90, 120]) {
    const p = F.espandi(M.goniometro({ x: 100, y: 100 }, 70, { angolo: g }));
    const raggi = p.filter((q) => q.t === 'linea' && q.tinta === 'rosso');
    assert.equal(raggi.length, 2, `${g}°: servono i due lati dell angolo`);
    const gradi = raggi.map((q) => {
      const a = Math.atan2(100 - q.a.y, q.a.x - 100) * 180 / Math.PI;
      return (a + 360) % 360;
    }).sort((a, b) => a - b);
    const apertura = gradi[1] - gradi[0];
    assert.ok(Math.abs(apertura - g) < 0.01, `chiesti ${g}°, disegnati ${apertura.toFixed(1)}°`);
  }
});

test('il righello con tacche più fitte ne disegna davvero di più', () => {
  const grosso = F.espandi(M.righello(0, 0, 200, 16, 0, 10, 1));
  const fine = F.espandi(M.righello(0, 0, 200, 16, 0, 10, 0.1));
  const conta = (p) => {
    const linee = p.filter((q) => q.t === 'linea').length;
    const tratti = p.filter((q) => q.t === 'path').reduce((n, q) => n + (q.d.match(/M /g) ?? []).length, 0);
    return linee + tratti;
  };
  assert.ok(conta(fine) > conta(grosso) * 5, `il righello fine ha ${conta(fine)} tacche, quello grosso ${conta(grosso)}`);
  // E resta leggero: le tacche piccole stanno in un tracciato solo.
  assert.ok(fine.filter((q) => q.t === 'path').length <= 1, 'le tacche piccole vanno raccolte in un tracciato solo');
});

// ---------------------------------------------------------------------------
// Le figure, con i numeri delle loro lezioni
// ---------------------------------------------------------------------------

test('le tre scale dicono tre salti diversi', () => {
  const salto = (nome) => {
    const t = prims(nome).filter((q) => q.t === 'testo').map((q) => q.testo ?? '');
    const s = t.find((x) => x.includes('gradin'));
    assert.ok(s, `${nome}: manca il salto evidenziato`);
    return s;
  };
  assert.ok(salto('mat-scala-lunghezza').includes('× 1000'), 'dal km al m sono mille');
  assert.ok(salto('mat-scala-massa').includes('× 1000'), 'dal kg al g sono mille');
  // E nelle figure dei quadrati e dei cubi il salto si legge nel disegno.
  const sup = prims('mat-scala-superficie').filter((q) => q.t === 'testo').map((q) => q.testo ?? '');
  assert.ok(sup.some((x) => x.includes('100 cm²')), 'la superficie salta di cento');
  const vol = prims('mat-scala-volume').filter((q) => q.t === 'testo').map((q) => q.testo ?? '');
  assert.ok(vol.some((x) => x.includes('1000 cm³')), 'il volume salta di mille');
});

test('il quadrato del decimetro contiene cento caselle e il cubo mille', () => {
  // Si controlla l attrezzo, non la figura: nella figura ci sono anche le
  // linee delle quote, che non c entrano con le divisioni.
  for (const n of [4, 10]) {
    const q = F.espandi(M.quadratoDiviso(0, 0, 120, n)).filter((x) => x.t === 'linea');
    assert.equal(q.length, 2 * (n - 1), `quadrato diviso in ${n}: servono ${2 * (n - 1)} divisioni`);
    const c = F.espandi(M.cuboDiviso(0, 0, 120, n)).filter((x) => x.t === 'linea');
    assert.equal(c.length, 6 * (n - 1), `cubo diviso in ${n}: tre facce, due serie di ${n - 1} divisioni`);
  }
  // E le figure del capitolo usano proprio dieci parti per lato.
  assert.ok(
    prims('mat-scala-superficie').filter((x) => x.t === 'linea' && x.spessore === 0.9).length >= 18,
    'il decimetro quadrato è diviso in dieci per lato',
  );
  assert.ok(
    prims('mat-scala-volume').filter((x) => x.t === 'linea' && x.spessore === 0.8).length >= 54,
    'il decimetro cubo è diviso in dieci per lato',
  );
});

test('la scala delle masse mostra il gradino vuoto fra tonnellata e chilogrammo', () => {
  const p = prims('mat-scala-massa');
  const vuoto = p.filter((q) => q.t === 'linea' && q.tratteggio);
  assert.equal(vuoto.length, 1, 'un solo gradino vuoto, quello fra t e kg');
  const unita = p.filter((q) => q.t === 'testo' && ['t', 'kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'].includes(q.testo));
  assert.equal(unita.length, 8, 'otto unità scritte, più il gradino vuoto');
  // Il gradino vuoto sta fra la t e il kg, non altrove.
  const t = unita.find((q) => q.testo === 't');
  const kg = unita.find((q) => q.testo === 'kg');
  assert.ok(vuoto[0].da.x > t.p.x && vuoto[0].da.x < kg.p.x, 'il gradino vuoto deve stare fra t e kg');
});

test('l orologio della lezione segna un ora e mezza, non un ora e cinquanta', () => {
  const p = prims('mat-sessagesimale');
  const minuti = p.find((q) => q.t === 'linea' && q.tinta === 'blu');
  assert.ok(minuti, 'manca la lancetta dei minuti');
  // A e mezza la lancetta dei minuti punta in basso.
  assert.ok(minuti.a.y > minuti.da.y, 'alle e mezza i minuti puntano in basso');
  // E la figura mostra la scrittura giusta e quella sbagliata.
  const scritte = p.filter((q) => q.t === 'testo').map((q) => q.testo ?? '');
  assert.ok(scritte.includes('1 h 30 min'), 'manca la scrittura giusta');
  assert.ok(scritte.includes('1 h 50 min'), 'manca la scrittura sbagliata, quella da barrare');
});

test('tutte le quattordici figure del capitolo esistono', () => {
  const attese = [
    'mat-grandezza-misura', 'mat-campione', 'mat-scala-lunghezza', 'mat-scala-massa',
    'mat-litro-dm3', 'mat-scala-superficie', 'mat-scala-volume', 'mat-sessagesimale',
    'mat-ordine-grandezza', 'mat-notazione-scientifica', 'mat-grandezze-derivate',
    'mat-sensibilita', 'mat-arrotondamento', 'mat-goniometro',
  ];
  for (const nome of attese) assert.ok(F.figura(nome), `manca ${nome}`);
  assert.equal(attese.length, 14, 'quattordici lezioni, quattordici figure');
});

test('nessuna scritta di queste figure si sovrappone a un altra', () => {
  // Si confrontano i riquadri, non i punti di ancoraggio: due scritte lunghe
  // possono avere l ancoraggio lontano e sovrapporsi lo stesso. È così che
  // « 30,5° » finiva sopra il « 30 » del goniometro.
  const riquadro = (q) => {
    const t = scritta(q);
    const w = t.length * (q.corpo ?? 12) * 0.55;
    const h = q.corpo ?? 12;
    const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'mezzo' ? q.p.x - w / 2 : q.p.x;
    // Il punto è il CENTRO della scritta: Figura.tsx mette la base 0,35 · corpo
    // più in basso. Un riquadro alto 0,9 · corpo, centrato sul punto.
    return { x0, x1: x0 + w, y0: q.p.y - h * 0.45, y1: q.p.y + h * 0.45 };
  };
  const guai = [];
  for (const nome of F.nomiFigure().filter(controllata)) {
    const scritte = prims(nome).filter((q) => q.t === 'testo' && ((q.testo && q.testo.length) || q.chiave));
    for (let i = 0; i < scritte.length; i++) {
      for (let j = i + 1; j < scritte.length; j++) {
        const a = riquadro(scritte[i]);
        const b = riquadro(scritte[j]);
        if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) {
          const na = scritte[i].testo || scritte[i].chiave;
          const nb = scritte[j].testo || scritte[j].chiave;
          guai.push(`${nome}: "${na}" e "${nb}" si sovrappongono`);
        }
      }
    }
  }
  assert.deepEqual(guai, [], 'scritte accavallate');
});

test('le etichette delle figure stanno nel riquadro in tutte e quattro le lingue', () => {
  // In tedesco le parole sono più lunghe: « gestreckter Winkel » contro
  // « angolo piatto ». Una figura che sta in italiano può sbordare in tedesco.
  const nomi = F.nomiFigure().filter(controllata);
  const guai = [];
  for (const nome of nomi) {
    const f = F.figura(nome);
    for (const q of F.espandi(f.prims)) {
      if (q.t !== 'testo' || !q.chiave) continue;
      for (const lang of ['it', 'fr', 'de', 'en']) {
        const t = DICT[lang][q.chiave] ? scritta(q, lang) : undefined;
        assert.ok(t, `${nome}: la chiave ${q.chiave} manca in ${lang}`);
        const w = t.length * (q.corpo ?? 12) * 0.55;
        const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'mezzo' ? q.p.x - w / 2 : q.p.x;
        if (x0 < -1 || x0 + w > f.w + 1) {
          guai.push(`${nome} (${lang}): "${t.slice(0, 24)}…" esce di ${Math.round(Math.max(-x0, x0 + w - f.w))}px`);
        }
      }
    }
  }
  assert.deepEqual(guai, [], 'etichette fuori dal riquadro');
});

// In fisica questo controllo trovò « utilizzatore » scritto sopra la
// lampadina. Qui trova una scritta posata su una linea spessa: è così che
// « 30,5° » finiva sopra il raggio del goniometro.
test('in nessuna figura di matematica una scritta copre una linea', () => {
  const riquadro = (q) => {
    const t = scritta(q);
    const w = t.length * (q.corpo ?? 12) * 0.55;
    const h = q.corpo ?? 12;
    const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'mezzo' ? q.p.x - w / 2 : q.p.x;
    // Centrato sul punto, come lo disegna Figura.tsx: solo cifre e maiuscole.
    return { x0, x1: x0 + w, y0: q.p.y - h * 0.38, y1: q.p.y + h * 0.38 };
  };
  // Due sovrapposizioni sono volute e vanno lasciate stare: nell orologio la
  // lancetta passa sopra i numeri del quadrante, come in un orologio vero, e
  // la riga rossa barra apposta la scrittura sbagliata « 1 h 50 min ».
  // Lo stesso vale per la via sbagliata della trappola sugli sconti, che
  // va barrata perché lo studente veda che è da scartare.
  const VOLUTE = new Set(['mat-sessagesimale', 'mat-trappola-sconto']);
  const guai = [];
  for (const nome of F.nomiFigure().filter((n) => controllata(n) && !VOLUTE.has(n))) {
    const p = prims(nome);
    const scritte = p.filter((q) => q.t === 'testo' && ((q.testo && q.testo.length) || q.chiave));
    // Solo le linee spesse: quelle sottili sono griglie e tacche, sopra cui
    // una scritta ci sta benissimo.
    const linee = p.filter((q) => q.t === 'linea' && (q.spessore ?? 1) >= 2 && !q.tratteggio);
    for (const q of scritte) {
      const r = riquadro(q);
      for (const l of linee) {
        let sopra = false;
        for (let t = 0; t <= 1; t += 0.02) {
          const x = l.da.x + (l.a.x - l.da.x) * t;
          const y = l.da.y + (l.a.y - l.da.y) * t;
          if (x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1) { sopra = true; break; }
        }
        if (sopra) { guai.push(`${nome}: "${q.testo || q.chiave}" copre una linea`); break; }
      }
    }
  }
  assert.deepEqual([...new Set(guai)], [], 'scritte sopra le linee');
});

// Una quota misura una figura dall'esterno: la sua linea non deve cadere
// dentro un poligono pieno. Questo controllo nasce da un errore ripetuto
// quattro volte: per una quota verticale tracciata dall'alto in basso la
// perpendicolare punta a SINISTRA, quindi uno scarto negativo la porta
// dentro la figura invece che fuori.
test('nessuna quota di matematica cade dentro la figura che misura', () => {
  const dentro = (pt, punti) => {
    let in_ = false;
    for (let i = 0, j = punti.length - 1; i < punti.length; j = i++) {
      const a = punti[i];
      const b = punti[j];
      if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
    }
    return in_;
  };
  const guai = [];
  for (const nome of F.nomiFigure().filter(controllata)) {
    const grezze = F.figura(nome).prims;
    const pieni = grezze.filter((q) => q.t === 'poly' && q.riempi && q.punti.length >= 3);
    for (const q of grezze.filter((x) => x.t === 'quota')) {
      const dx = q.a.x - q.da.x;
      const dy = q.a.y - q.da.y;
      const l = Math.hypot(dx, dy) || 1;
      const perp = { x: -dy / l, y: dx / l };
      const s = q.scarto ?? 0;
      const mezzo = { x: (q.da.x + q.a.x) / 2 + perp.x * s, y: (q.da.y + q.a.y) / 2 + perp.y * s };
      if (pieni.some((p) => dentro(mezzo, p.punti))) {
        guai.push(`${nome}: la quota « ${q.testo ?? q.chiave} » cade dentro un poligono pieno`);
      }
    }
  }
  assert.deepEqual(guai, [], 'quote dalla parte sbagliata');
});

// Due spazi di fila, in un disegno SVG, non si vedono: il browser ne lascia
// uno solo. Il titolo « 3x − 5 = 7      x = 4 ? » diventava
// « 3x − 5 = 7 x = 4 ? », e « x = 4 » sembrava un pezzo dell equazione.
// Per staccare due cose servono due scritte, ognuna al suo posto.
test('nessuna scritta di matematica conta sugli spazi doppi', () => {
  const guai = [];
  for (const nome of F.nomiFigure().filter(controllata)) {
    for (const q of prims(nome)) {
      if (q.t !== 'testo') continue;
      if (q.testo && / {2,}/.test(q.testo)) guai.push(`${nome}: « ${q.testo} »`);
      if (!q.chiave) continue;
      for (const lang of ['it', 'fr', 'de', 'en']) {
        const t = DICT[lang][q.chiave] ?? '';
        if (/ {2,}/.test(t)) guai.push(`${nome} (${lang}): « ${t} »`);
      }
    }
  }
  assert.deepEqual(guai, [], 'spazi doppi che il disegno non mostrerebbe');
});

// Una forma piena disegnata DOPO una scritta le passa sopra e la nasconde.
// È così che i pallini verdi dei due treni coprivano il 6, il 12, il 18 e
// il 24 della retta: proprio i numeri della risposta. Conta l ordine in cui
// si disegna, non soltanto dove.
test('nessuna forma piena di matematica copre una scritta disegnata prima', () => {
  const dentroPoligono = (pt, punti) => {
    let in_ = false;
    for (let i = 0, j = punti.length - 1; i < punti.length; j = i++) {
      const a = punti[i];
      const b = punti[j];
      if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
    }
    return in_;
  };
  const guai = [];
  for (const nome of F.nomiFigure().filter(controllata)) {
    const p = prims(nome);
    p.forEach((q, i) => {
      if (q.t !== 'testo') return;
      const t = scritta(q);
      if (!t.trim()) return;
      const corpo = q.corpo ?? 12;
      const w = t.length * corpo * 0.55;
      const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'mezzo' ? q.p.x - w / 2 : q.p.x;
      // Una griglia di punti dentro il riquadro della scritta, un po
      // rientrata dai bordi: basta che uno solo sia coperto.
      const punti = [];
      for (let a = 1; a <= 5; a++) for (let b = 1; b <= 3; b++) {
        punti.push({ x: x0 + (w * a) / 6, y: q.p.y + corpo * 0.3 * (b - 2) });
      }
      for (let j = i + 1; j < p.length; j++) {
        const s = p[j];
        if (!s.riempi) continue;
        let copre = false;
        if (s.t === 'cerchio') copre = punti.some((pt) => Math.hypot(pt.x - s.c.x, pt.y - s.c.y) < s.r - 0.5);
        else if (s.t === 'ellisse') copre = punti.some((pt) => ((pt.x - s.c.x) / s.rx) ** 2 + ((pt.y - s.c.y) / s.ry) ** 2 < 0.95);
        else if (s.t === 'poly' && s.chiusa !== false && s.punti.length >= 3) copre = punti.some((pt) => dentroPoligono(pt, s.punti));
        if (copre) { guai.push(`${nome}: « ${t} » è coperta da un ${s.t} pieno disegnato dopo`); break; }
      }
    });
  }
  assert.deepEqual(guai, [], 'scritte nascoste sotto una forma piena');
});

// Il punto di una scritta è il suo CENTRO: Figura.tsx e figureSvg.ts mettono
// la linea di base 0,35 · corpo più in basso. Chi posa la scritta come se il
// punto fosse la base la ritrova 4-6 unità troppo in basso: i numeri nei
// cerchietti toccavano il bordo di sotto, e la riga che barra « 1 h 50 min »
// sfiorava la cima delle lettere invece di passarci in mezzo.
test('una scritta dentro un cerchietto di matematica ne sta al centro', () => {
  const guai = [];
  for (const nome of F.nomiFigure().filter(controllata)) {
    const p = prims(nome);
    const cerchi = p.filter((q) => q.t === 'cerchio' && q.r >= 6 && q.r <= 30);
    for (const t of p.filter((q) => q.t === 'testo' && q.ancora === 'mezzo')) {
      for (const c of cerchi) {
        const dy = t.p.y - c.c.y;
        if (Math.abs(t.p.x - c.c.x) < 1.5 && Math.abs(dy) <= c.r && Math.abs(dy) > 1) {
          guai.push(`${nome}: « ${t.testo || t.chiave} » sta ${dy.toFixed(1)} fuori dal centro del cerchio`);
        }
      }
    }
  }
  assert.deepEqual(guai, [], 'scritte fuori centro nei cerchietti');
});

test('una scritta sola in un riquadro di una riga ne sta al centro in altezza', () => {
  const guai = [];
  for (const nome of F.nomiFigure().filter(controllata)) {
    const p = prims(nome);
    const scatole = p.filter((q) => q.t === 'poly' && q.riempi && q.punti.length === 4).map((q) => {
      const xs = q.punti.map((t) => t.x);
      const ys = q.punti.map((t) => t.y);
      return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    }).filter((b) => b.y1 - b.y0 >= 10 && b.y1 - b.y0 <= 40);
    const scritte = p.filter((q) => q.t === 'testo');
    for (const b of scatole) {
      const dentro = scritte.filter((t) => t.p.x >= b.x0 && t.p.x <= b.x1 && t.p.y >= b.y0 && t.p.y <= b.y1);
      if (!dentro.length) continue;
      // Più righe nello stesso riquadro: allora non devono stare al centro.
      if (Math.max(...dentro.map((t) => t.p.y)) - Math.min(...dentro.map((t) => t.p.y)) > 3) continue;
      for (const t of dentro) {
        const dy = t.p.y - (b.y0 + b.y1) / 2;
        if (Math.abs(dy) > 1.5) guai.push(`${nome}: « ${t.testo || t.chiave} » sta ${dy.toFixed(1)} fuori dal centro del riquadro`);
      }
    }
  }
  assert.deepEqual(guai, [], 'scritte fuori centro nei riquadri');
});

// Una riga di separazione, lunga e orizzontale, non deve passare sopra una
// scritta. Le quote « 10 cm » sotto il cubo e sotto il quadrato finivano
// tagliate dalla riga grigia che separa il disegno dal risultato: il test
// delle linee guardava solo quelle spesse, e questa è sottile.
// Le figure fatte su un piano cartesiano con il reticolo (piano.ts): i loro
// numeri degli assi stanno accanto alle righe del reticolo per costruzione.
const PIANI_CON_RETICOLO = ['mat-sg-', 'es-mat-sg-', 'mat-eq-', 'mat-sis-', 'es-mat-sis-', 'mat-fl-', 'es-mat-fl-', 'mat-alg-frazioni-algebriche', 'mat-ve-', 'mat-ga-'];
test('le righe di separazione di matematica non tagliano le scritte', () => {
  const guai = [];
  for (const nome of F.nomiFigure().filter(controllata)) {
    const f = F.figura(nome);
    const p = prims(nome);
    // Le righe di separazione sono quelle grigie e sottili che attraversano
    // la figura; la linea di una quota, invece, ha la sua scritta vicina apposta.
    // Il reticolo di un piano cartesiano non è fatto di righe di separazione:
    // una sua riga è attraversata da righe verticali uguali, e i numeri
    // dell'asse y le stanno accanto per costruzione. Vale solo per le figure
    // con un piano a reticolo (PIANI_CON_RETICOLO): per tutte le altre il
    // controllo resta identico a prima.
    const sottile = (q) => q.t === 'linea' && q.tinta === 'tenue' && (q.spessore ?? 1) <= 1 && !q.tratteggio;
    const verticali = PIANI_CON_RETICOLO.some((pre) => nome.startsWith(pre)) ? p.filter((q) => sottile(q) && Math.abs(q.a.x - q.da.x) < 0.5) : [];
    const delReticolo = (r) => verticali.some((v) => v.da.x > Math.min(r.da.x, r.a.x) + 0.5 && v.da.x < Math.max(r.da.x, r.a.x) - 0.5
      && r.da.y > Math.min(v.da.y, v.a.y) - 0.5 && r.da.y < Math.max(v.da.y, v.a.y) + 0.5);
    const righe = p.filter((q) => sottile(q)
      && Math.abs(q.a.y - q.da.y) < 0.5 && Math.abs(q.a.x - q.da.x) > f.w * 0.6 && !delReticolo(q));
    for (const q of p.filter((x) => x.t === 'testo')) {
      const t = scritta(q);
      if (!t.trim()) continue;
      const h = q.corpo ?? 12;
      const w = t.length * h * 0.55;
      const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'mezzo' ? q.p.x - w / 2 : q.p.x;
      for (const r of righe) {
        const xa = Math.min(r.da.x, r.a.x);
        const xb = Math.max(r.da.x, r.a.x);
        // Non basta che non la tagli: le deve stare ad almeno 3 unità. Sotto il
        // quadrato la riga correva fra la quota e la sua scritta, a 2 unità da
        // entrambe, e separava il « 10 cm » dalla sua freccia.
        if (r.da.y > q.p.y - h * 0.45 - 3 && r.da.y < q.p.y + h * 0.45 + 3 && x0 + w > xa && x0 < xb) {
          guai.push(`${nome}: la riga a y = ${r.da.y} taglia o sfiora « ${t} »`);
        }
      }
    }
  }
  assert.deepEqual(guai, [], 'righe che tagliano le scritte');
});

// Una riga rossa che barra una scritta deve passarle a metà. Tre figure la
// facevano passare sulla cima delle cifre (« 1 h 50 min », « 12 × 10³ »,
// « 75 + 15 = 90 »): la riga era stata messa a metà della scritta pensando
// che il punto fosse la base, ma il punto è il centro.
test('le righe che barrano una scritta di matematica le passano a metà', () => {
  const guai = [];
  let barrate = 0;
  for (const nome of F.nomiFigure().filter(controllata)) {
    const p = prims(nome);
    const righe = p.filter((q) => q.t === 'linea' && q.tinta === 'rosso' && (q.spessore ?? 1) >= 1.8 && !q.tratteggio && Math.abs(q.a.y - q.da.y) < 0.5);
    for (const q of p.filter((x) => x.t === 'testo' && x.testo)) {
      const h = q.corpo ?? 12;
      const w = q.testo.length * h * 0.55;
      const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'mezzo' ? q.p.x - w / 2 : q.p.x;
      for (const r of righe) {
        const xa = Math.min(r.da.x, r.a.x);
        const xb = Math.max(r.da.x, r.a.x);
        // Una barra copre quasi tutta la scritta in larghezza e le sta vicina.
        if (xa > x0 + w * 0.2 || xb < x0 + w * 0.8 || Math.abs(r.da.y - q.p.y) > h * 0.6) continue;
        barrate++;
        if (Math.abs(r.da.y - q.p.y) > 1.5) guai.push(`${nome}: la riga su « ${q.testo} » passa ${(r.da.y - q.p.y).toFixed(1)} fuori dal centro`);
      }
    }
  }
  assert.ok(barrate >= 3, 'le tre scritte barrate devono essere riconosciute');
  assert.deepEqual(guai, [], 'righe che barrano fuori centro');
});
