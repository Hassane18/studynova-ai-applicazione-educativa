// Test delle figure di fisica.
//
// Qui si controlla che il disegno rispetti le leggi che la lezione enuncia.
// Una leva disegnata fuori equilibrio, due angoli di riflessione diversi o
// un'altalena in cui l'energia totale cambia sarebbero disegni che smentiscono
// il testo accanto — e il disegno vince sempre, nella memoria.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FIS = require(path.join(dir, 'geometry', 'fisica.js'));
require(path.join(dir, 'geometry', 'figureFisica.js'));

const prims = (nome) => F.espandi(F.figura(nome).prims);
const lunghezza = (p) => Math.hypot(p.a.x - p.da.x, p.a.y - p.da.y);

// Una freccia disegnata è due cose: l'asta (una linea) e la punta (un
// triangolo pieno). L'asta viene accorciata per far posto alla punta, quindi
// misurare solo l'asta sottostima la freccia — e sottostima di più quelle
// corte, falsando ogni confronto. Qui si misura dalla coda alla punta vera.
function frecce(prims, tinta) {
  const aste = prims.filter((q) => q.t === 'linea' && q.tinta === tinta);
  const punte = prims.filter((q) => q.t === 'poly' && q.riempi === tinta && q.punti.length === 3);
  return aste.map((asta) => {
    let fine = asta.a;
    let meglio = Infinity;
    for (const punta of punte) {
      for (const v of punta.punti) {
        const d = Math.hypot(v.x - asta.a.x, v.y - asta.a.y);
        if (d < 14 && d < meglio) {
          meglio = d;
          // Il vertice più lontano dalla coda è la punta vera.
          fine = punta.punti.reduce((m, w) =>
            Math.hypot(w.x - asta.da.x, w.y - asta.da.y) > Math.hypot(m.x - asta.da.x, m.y - asta.da.y) ? w : m, punta.punti[0]);
        }
      }
    }
    return Math.hypot(fine.x - asta.da.x, fine.y - asta.da.y);
  });
}
const gradiCon = (dx, dy) => (Math.atan2(dy, dx) * 180) / Math.PI;

// ---------------------------------------------------------------------------
// Ottica
// ---------------------------------------------------------------------------

test('l angolo di incidenza è uguale all angolo di riflessione', () => {
  const p = prims('fis-riflessione');
  // I due raggi sono le linee gialle lunghe; la normale è tratteggiata.
  const raggi = p.filter((q) => q.t === 'linea' && q.tinta === 'giallo' && lunghezza(q) > 60);
  assert.equal(raggi.length, 2, `raggi trovati: ${raggi.length}`);
  // L'angolo di ciascun raggio con la verticale (la normale).
  const conNormale = (r) => {
    const dx = Math.abs(r.a.x - r.da.x);
    const dy = Math.abs(r.a.y - r.da.y);
    return Math.abs(gradiCon(dy, dx));
  };
  const a = conNormale(raggi[0]);
  const b = conNormale(raggi[1]);
  assert.ok(Math.abs(a - b) < 0.6, `angoli ${a.toFixed(1)}° e ${b.toFixed(1)}°: devono essere uguali`);
});

test('entrando nell acqua il raggio piega verso la normale', () => {
  const p = prims('fis-rifrazione');
  const raggi = p.filter((q) => q.t === 'linea' && (q.tinta === 'giallo' || q.tinta === 'ocra') && lunghezza(q) > 50);
  assert.ok(raggi.length >= 2, 'servono il raggio incidente e quello rifratto');
  const conNormale = (r) => {
    const dx = Math.abs(r.a.x - r.da.x);
    const dy = Math.abs(r.a.y - r.da.y);
    return (Math.atan2(dx, dy) * 180) / Math.PI;
  };
  const incidente = raggi.find((r) => r.tinta === 'giallo');
  const rifratto = raggi.find((r) => r.tinta === 'ocra');
  assert.ok(conNormale(rifratto) < conNormale(incidente) - 5,
    `rifratto ${conNormale(rifratto).toFixed(0)}° non piega verso la normale rispetto a ${conNormale(incidente).toFixed(0)}°`);
});

test('la lente convergente raccoglie i raggi in un punto solo', () => {
  const p = prims('fis-lenti');
  // Il fuoco è il cerchietto rosso: ce n'è uno, e solo nella metà sinistra.
  const fuochi = p.filter((q) => q.t === 'cerchio' && q.riempi === 'rosso');
  assert.equal(fuochi.length, 1, 'un solo fuoco disegnato');
  assert.ok(fuochi[0].c.x < 182, 'il fuoco appartiene alla lente convergente, a sinistra');
});

test('l onda acuta ha più cicli di quella grave', () => {
  const p = prims('fis-onda-suono');
  const onde = p.filter((q) => q.t === 'poly' && q.chiusa === false && q.punti.length > 20);
  assert.equal(onde.length, 2);
  // Conto le volte che l'onda passa dal salire allo scendere.
  const picchi = (o) => {
    let n = 0;
    for (let i = 1; i < o.punti.length - 1; i++) {
      if (o.punti[i].y < o.punti[i - 1].y && o.punti[i].y <= o.punti[i + 1].y) n++;
    }
    return n;
  };
  const [sopra, sotto] = onde.sort((a, b) => a.punti[0].y - b.punti[0].y);
  assert.ok(picchi(sotto) > picchi(sopra), `l acuta deve avere più picchi: ${picchi(sotto)} contro ${picchi(sopra)}`);
});

// ---------------------------------------------------------------------------
// Forze e leve
// ---------------------------------------------------------------------------

test('le frecce delle forze sono disegnate in scala', () => {
  const p = prims('fis-risultante');
  const blu = p.filter((q) => q.t === 'linea' && q.tinta === 'blu');
  const rosso = p.filter((q) => q.t === 'linea' && q.tinta === 'rosso');
  assert.equal(blu.length, 1, 'una freccia da 400 N');
  assert.equal(rosso.length, 1, 'una freccia da 450 N');
  const rapporto = lunghezza(rosso[0]) / lunghezza(blu[0]);
  assert.ok(Math.abs(rapporto - 450 / 400) < 0.05,
    `le frecce stanno come ${rapporto.toFixed(2)}, dovrebbero stare come ${(450 / 400).toFixed(2)}`);
});

test('la leva dell esempio è disegnata in equilibrio', () => {
  const p = prims('fis-leva-equilibrio');
  // Il fulcro è il triangolo grigio; i due bracci vanno misurati da lì.
  const fulcro = p.find((q) => q.t === 'poly' && q.riempi === 'grigio');
  assert.ok(fulcro, 'manca il fulcro');
  const xf = fulcro.punti[0].x;
  const asta = p.filter((q) => q.t === 'linea' && (q.spessore ?? 0) > 4)[0];
  assert.ok(asta, 'manca l asta');
  const sinistro = Math.abs(Math.min(asta.da.x, asta.a.x) - xf);
  const destro = Math.abs(Math.max(asta.da.x, asta.a.x) - xf);
  // 60 cm contro 20 cm: il braccio lungo è il triplo.
  assert.ok(Math.abs(sinistro / destro - 3) < 0.1, `i bracci stanno come ${(sinistro / destro).toFixed(2)} invece che come 3`);
  // E l'equilibrio regge: 200 x 60 = 600 x 20.
  assert.equal(200 * 60, 600 * 20);
});

test('i tre generi di leva si distinguono per che cosa sta in mezzo', () => {
  const p = prims('fis-leve-generi');
  const fulcri = p.filter((q) => q.t === 'poly' && q.riempi === 'grigio').sort((a, b) => a.punti[0].y - b.punti[0].y);
  assert.equal(fulcri.length, 3, 'tre leve, tre fulcri');
  const rosse = p.filter((q) => q.t === 'linea' && q.tinta === 'rosso').sort((a, b) => a.da.y - b.da.y);
  const verdi = p.filter((q) => q.t === 'linea' && q.tinta === 'verde').sort((a, b) => a.da.y - b.da.y);
  assert.equal(rosse.length, 3);
  assert.equal(verdi.length, 3);
  const inMezzo = (a, b, c) => a > Math.min(b, c) && a < Math.max(b, c);
  // Primo genere: il fulcro in mezzo. Secondo: la resistenza. Terzo: la potenza.
  assert.ok(inMezzo(fulcri[0].punti[0].x, rosse[0].da.x, verdi[0].da.x), 'primo genere: fulcro in mezzo');
  assert.ok(inMezzo(rosse[1].da.x, fulcri[1].punti[0].x, verdi[1].da.x), 'secondo genere: resistenza in mezzo');
  assert.ok(inMezzo(verdi[2].da.x, fulcri[2].punti[0].x, rosse[2].da.x), 'terzo genere: potenza in mezzo');
});

test('con la stessa forza la massa tripla accelera un terzo', () => {
  const p = prims('fis-seconda-newton');
  const forze = frecce(p, 'rosso');
  const acc = frecce(p, 'verde');
  assert.equal(forze.length, 2, 'due frecce di forza');
  assert.equal(acc.length, 2, 'due frecce di accelerazione');
  // Le due forze sono uguali.
  assert.ok(Math.abs(forze[0] - forze[1]) < 1, 'le forze devono essere uguali');
  // Le accelerazioni stanno come 3 a 1, come le masse al contrario.
  const [a, b] = acc.sort((x, y) => y - x);
  assert.ok(Math.abs(a / b - 3) < 0.1, `le accelerazioni stanno come ${(a / b).toFixed(2)} invece che come 3`);
});

test('azione e reazione sono uguali e opposte', () => {
  const p = prims('fis-azione-reazione');
  const blu = p.filter((q) => q.t === 'linea' && q.tinta === 'blu');
  const verde = p.filter((q) => q.t === 'linea' && q.tinta === 'verde');
  assert.equal(blu.length, 1);
  assert.equal(verde.length, 1);
  assert.ok(Math.abs(lunghezza(blu[0]) - lunghezza(verde[0])) < 1, 'le due forze devono essere uguali');
  // Una punta in su, l'altra in giù.
  const versoBlu = Math.sign(blu[0].a.y - blu[0].da.y);
  const versoVerde = Math.sign(verde[0].a.y - verde[0].da.y);
  assert.equal(versoBlu * versoVerde, -1, 'devono essere opposte');
});

// ---------------------------------------------------------------------------
// Fluidi ed energia
// ---------------------------------------------------------------------------

test('la pressione cresce con la profondità, in proporzione', () => {
  const p = prims('fis-pressione-profondita');
  const aste = p.filter((q) => q.t === 'linea' && q.tinta === 'rosso').sort((a, b) => a.da.y - b.da.y);
  assert.equal(aste.length, 4, 'quattro profondità');
  const l = frecce(p, 'rosso').sort((a, b) => a - b);
  for (let i = 1; i < l.length; i++) {
    assert.ok(l[i] > l[i - 1], 'ogni freccia deve essere più lunga di quella sopra');
  }
  // La quarta è quattro volte la prima: è la proporzionalità con la profondità.
  assert.ok(Math.abs(l[3] / l[0] - 4) < 0.25, `rapporto ${(l[3] / l[0]).toFixed(2)} invece di 4`);
});

test('nei vasi comunicanti il livello è lo stesso in tutti', () => {
  const p = prims('fis-vasi-comunicanti');
  const livelli = p.filter((q) => q.t === 'poly' && q.riempi === 'pieno' && q.chiusa === true)
    .map((q) => Math.min(...q.punti.map((r) => r.y)));
  // Il recipiente di fondo sta più in basso; i quattro tubi hanno un solo livello.
  const tubi = livelli.filter((y) => y < 150);
  assert.equal(tubi.length, 4, 'quattro tubi');
  assert.ok(Math.max(...tubi) - Math.min(...tubi) < 0.5, 'il livello deve essere identico in tutti');
});

test('nell altalena l energia potenziale segue l altezza del seggiolino', () => {
  const p = prims('fis-altalena-energia');
  const viola = p.filter((q) => q.t === 'poly' && q.riempi === 'pienoViola' && q.punti.length === 4);
  const ocra = p.filter((q) => q.t === 'poly' && q.riempi === 'pienoOcra' && q.punti.length === 4);
  // Le barre stanno sopra la legenda, che è in fondo alla figura.
  const barre = (lista) => lista.filter((q) => Math.min(...q.punti.map((r) => r.y)) < 190 && Math.max(...q.punti.map((r) => r.x)) > 40);
  const alt = (q) => Math.max(...q.punti.map((r) => r.y)) - Math.min(...q.punti.map((r) => r.y));
  const colonna = (q) => Math.round(Math.min(...q.punti.map((r) => r.x)));
  const vp = barre(viola);
  const oc = barre(ocra);
  assert.equal(vp.length, 5, 'cinque barre di energia potenziale');
  assert.equal(oc.length, 5, 'cinque barre di energia cinetica');

  // Primo controllo: in ogni colonna la somma delle due barre è la stessa.
  // Questo dice solo che il disegno è coerente con sé stesso.
  const totali = new Map();
  for (const q of [...vp, ...oc]) totali.set(colonna(q), (totali.get(colonna(q)) ?? 0) + alt(q));
  assert.equal(totali.size, 5, 'cinque posizioni dell altalena');
  for (const t of totali.values()) {
    assert.ok(Math.abs(t - [...totali.values()][0]) < 1, `totale ${t} diverso: l energia non si conserva nel disegno`);
  }

  // Secondo controllo, quello che conta: l energia potenziale di ogni
  // posizione deve stare all altezza vera del seggiolino disegnato, perché
  // Ep = m · g · h. Il seggiolino è la pallina in cima alla sua colonna.
  const palline = p.filter((q) => q.t === 'cerchio' && q.r > 8);
  assert.equal(palline.length, 5, 'cinque seggiolini');
  const yBasso = Math.max(...palline.map((q) => q.c.y));
  const coppie = palline.map((pal) => {
    const bar = vp.find((q) => Math.abs(colonna(q) - (pal.c.x - 11)) < 2);
    assert.ok(bar, `nessuna barra sotto il seggiolino in x = ${pal.c.x}`);
    return { h: yBasso - pal.c.y, ep: alt(bar) };
  });
  const hMax = Math.max(...coppie.map((c) => c.h));
  const epMax = Math.max(...coppie.map((c) => c.ep));
  for (const c of coppie) {
    const attesa = (c.h / hMax) * epMax;
    assert.ok(
      Math.abs(c.ep - attesa) < 2.5,
      `a un altezza di ${c.h.toFixed(1)} la barra potenziale misura ${c.ep.toFixed(1)} invece di ${attesa.toFixed(1)}: Ep non e proporzionale all altezza`,
    );
  }
});

// ---------------------------------------------------------------------------
// Elettricità e magnetismo
// ---------------------------------------------------------------------------

test('il circuito in serie ha una via sola, quello in parallelo due', () => {
  const p = prims('fis-serie-parallelo');
  const lampade = p.filter((q) => q.t === 'cerchio' && q.riempi === 'pienoOcra');
  assert.equal(lampade.length, 4, 'due lampadine per circuito');
  const serie = lampade.filter((q) => q.c.x < 194);
  const parallelo = lampade.filter((q) => q.c.x >= 194);
  assert.equal(serie.length, 2);
  assert.equal(parallelo.length, 2);
  // In serie le due lampadine stanno sulla stessa verticale (stessa via);
  // in parallelo su verticali diverse (vie separate).
  assert.ok(Math.abs(serie[0].c.x - serie[1].c.x) < 1, 'in serie devono stare sulla stessa via');
  assert.ok(Math.abs(parallelo[0].c.x - parallelo[1].c.x) > 30, 'in parallelo devono stare su vie separate');
});

test('spezzando un magnete si ottengono due magneti completi', () => {
  const p = prims('fis-magnete-spezzato');
  const testi = p.filter((q) => q.t === 'testo');
  const nord = testi.filter((q) => q.testo === 'N');
  const sud = testi.filter((q) => q.testo === 'S');
  // Uno intero sopra, due pezzi sotto: tre N e tre S in tutto.
  assert.equal(nord.length, 3, `poli nord disegnati: ${nord.length}`);
  assert.equal(sud.length, 3, `poli sud disegnati: ${sud.length}`);
  // E sotto la rottura ogni pezzo ha il suo nord E il suo sud.
  const sotto = (l) => l.filter((q) => q.p.y > 120);
  assert.equal(sotto(nord).length, 2, 'ogni pezzo deve avere un nord');
  assert.equal(sotto(sud).length, 2, 'ogni pezzo deve avere un sud');
});

test('gli attrezzi disegnano le forze in scala, non a occhio', () => {
  const dieci = FIS.vettore({ x: 0, y: 0 }, 0, 10, { scala: 2 });
  const venti = FIS.vettore({ x: 0, y: 0 }, 0, 20, { scala: 2 });
  const l = (v) => Math.hypot(v[0].a.x - v[0].da.x, v[0].a.y - v[0].da.y);
  assert.ok(Math.abs(l(venti) / l(dieci) - 2) < 0.01, 'il doppio dell intensità deve dare il doppio della freccia');
});

test('tutte le figure di fisica esistono e disegnano qualcosa', () => {
  const attese = [
    'fis-grafico-st', 'fis-grafico-vt', 'fis-accelerazione',
    'fis-vettore-forza', 'fis-risultante', 'fis-forza-peso', 'fis-seconda-newton',
    'fis-inerzia', 'fis-azione-reazione', 'fis-attrito-tipi', 'fis-leve-generi', 'fis-leva-equilibrio',
    'fis-pressione', 'fis-pressione-profondita', 'fis-vasi-comunicanti', 'fis-pascal', 'fis-archimede',
    'fis-altalena-energia', 'fis-lavoro', 'fis-calore-temperatura', 'fis-propagazione',
    'fis-riflessione', 'fis-riflessione-diffusa', 'fis-rifrazione', 'fis-lenti', 'fis-prisma', 'fis-onda-suono',
    'fis-circuito', 'fis-serie-parallelo', 'fis-ohm', 'fis-magnete-poli', 'fis-magnete-spezzato', 'fis-elettromagnete',
  ];
  const mancanti = attese.filter((n) => !F.figura(n));
  assert.equal(mancanti.length, 0, `mancano: ${mancanti.join(', ')}`);
  for (const n of attese) assert.ok(F.figura(n).prims.length > 3, `${n} disegna quasi niente`);
});

// Questo controllo nasce da un errore vero: il quarto argomento di magnete()
// è 'verticale', non 'inverti', così i due magneti della riga di sotto erano
// identici e si affacciavano con poli DIVERSI — cioè si attraevano, mentre
// la didascalia diceva che si respingono.
test('i poli uguali si respingono e i poli diversi si attraggono', () => {
  const p = prims('fis-magnete-poli');
  const lettere = p.filter((q) => q.t === 'testo' && (q.testo === 'N' || q.testo === 'S'));
  assert.equal(lettere.length, 8, 'quattro magneti, due poli ciascuno');

  // Le lettere si dividono in due righe: sopra l attrazione, sotto la repulsione.
  const righe = new Map();
  for (const l of lettere) {
    const chiave = Math.round(l.p.y / 20);
    if (!righe.has(chiave)) righe.set(chiave, []);
    righe.get(chiave).push(l);
  }
  assert.equal(righe.size, 2, 'due righe di magneti');
  const ordinate = [...righe.values()].sort((a, b) => a[0].p.y - b[0].p.y);

  // In ogni riga le quattro lettere, da sinistra a destra, sono:
  // polo esterno sinistro, polo affacciato sinistro, polo affacciato
  // destro, polo esterno destro. Contano le due in mezzo.
  const affacciati = (riga) => {
    const ord = [...riga].sort((a, b) => a.p.x - b.p.x);
    assert.equal(ord.length, 4, 'quattro poli per riga');
    return [ord[1].testo, ord[2].testo];
  };

  const [sopraA, sopraB] = affacciati(ordinate[0]);
  assert.notEqual(sopraA, sopraB, `sopra si affacciano ${sopraA} e ${sopraB}: poli uguali non si attraggono`);

  const [sottoA, sottoB] = affacciati(ordinate[1]);
  assert.equal(sottoA, sottoB, `sotto si affacciano ${sottoA} e ${sottoB}: poli diversi non si respingono`);

  // E ogni magnete deve avere un nord e un sud: spezzandone uno non si
  // ottiene mai un polo solo.
  for (const riga of ordinate) {
    const ord = [...riga].sort((a, b) => a.p.x - b.p.x);
    for (const [x, y] of [[0, 1], [2, 3]]) {
      assert.notEqual(ord[x].testo, ord[y].testo, 'un magnete con due poli uguali non esiste');
    }
  }
});

// Anche questo nasce da un errore vero: nella legge di Ohm la lettera V
// cadeva sopra il + e il - della pila, e le tre scritte si impastavano.
test('in nessuna figura di fisica due scritte si sovrappongono', () => {
  const nomi = F.nomiFigure().filter((n) => n.startsWith('fis-'));
  const guai = [];
  for (const nome of nomi) {
    const scritte = prims(nome).filter((q) => q.t === 'testo' && ((q.testo && q.testo.length) || q.chiave));
    for (let i = 0; i < scritte.length; i++) {
      for (let j = i + 1; j < scritte.length; j++) {
        const a = scritte[i];
        const b = scritte[j];
        const d = Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y);
        if (d < 9) guai.push(`${nome}: "${a.testo || a.chiave}" e "${b.testo || b.chiave}" distanti ${d.toFixed(1)}`);
      }
    }
  }
  assert.deepEqual(guai, [], 'scritte accavallate');
});

// Le scritte non devono finire sopra un simbolo tondo (la lampadina, una
// ruota, un seggiolino) né attraversare un filo: era il caso di
// "utilizzatore" sopra la lampadina e di "conduttori" sul filo di sinistra.
// La larghezza di una scritta si stima come negli altri controlli delle
// figure: numero di lettere per corpo per 0,55.
test('in nessuna figura di fisica una scritta copre un simbolo o un filo', () => {
  const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));
  const it = DICT.it;
  const larghezza = (q) => {
    const t = q.testo && q.testo.length ? q.testo : it[q.chiave];
    assert.ok(t, `chiave assente dal dizionario: ${q.chiave}`);
    return t.length * (q.corpo || 12) * 0.55;
  };
  const riquadro = (q) => {
    const w = larghezza(q);
    const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'mezzo' ? q.p.x - w / 2 : q.p.x;
    const h = (q.corpo || 12);
    return { x0, x1: x0 + w, y0: q.p.y - h * 0.8, y1: q.p.y + h * 0.25 };
  };
  const dentro = (r, x, y) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1;

  // I nomi degli assi li posiziona piano.ts, lo stesso generatore delle 63
  // figure di matematica già consegnate: non si tocca in questa fase, quindi
  // le tre figure costruite con il piano restano fuori da questo controllo.
  const DEL_PIANO = new Set(['fis-accelerazione', 'fis-grafico-st', 'fis-grafico-vt']);
  const guai = [];
  for (const nome of F.nomiFigure().filter((n) => n.startsWith('fis-') && !DEL_PIANO.has(n))) {
    const p = prims(nome);
    const scritte = p.filter((q) => q.t === 'testo' && ((q.testo && q.testo.length) || q.chiave));
    const tondi = p.filter((q) => q.t === 'cerchio' && q.r >= 8);
    const fili = p.filter((q) => q.t === 'linea' && (q.spessore || 1) >= 2 && !q.tratteggio);
    for (const q of scritte) {
      const r = riquadro(q);
      const eti = q.testo || q.chiave;
      for (const c of tondi) {
        // Una lettera messa apposta al centro del tondo va bene.
        const suoCentro = Math.abs((r.x0 + r.x1) / 2 - c.c.x) < 3 && Math.abs(q.p.y - c.c.y) < 9;
        if (suoCentro) continue;
        const vicinoX = Math.max(r.x0, Math.min(c.c.x, r.x1));
        const vicinoY = Math.max(r.y0, Math.min(c.c.y, r.y1));
        if (Math.hypot(c.c.x - vicinoX, c.c.y - vicinoY) < c.r) guai.push(`${nome}: "${eti}" copre un tondo`);
      }
      for (const f of fili) {
        // Si guarda solo il tratto, a passi fitti: basta e avanza.
        for (let t = 0; t <= 1; t += 0.02) {
          const x = f.da.x + (f.a.x - f.da.x) * t;
          const y = f.da.y + (f.a.y - f.da.y) * t;
          if (dentro(r, x, y)) { guai.push(`${nome}: "${eti}" attraversa un filo`); break; }
        }
      }
    }
  }
  assert.deepEqual([...new Set(guai)], [], 'scritte sopra simboli o fili');
});
