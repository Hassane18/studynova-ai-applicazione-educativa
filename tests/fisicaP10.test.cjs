// Le figure del corso completo di fisica, parte 10 « Magnetismo ed elettromagnetismo » (fis-p10-*, es-fis-p10-*).
// Primo: ogni figura riletta dal disegno. Secondo: le parole nelle quattro lingue. Terzo: le scritte, che non devono toccarsi
// né toccare i contorni, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP10.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p10-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');

const vic = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const frecce = (nome, tinta) => grezze(nome).filter((q) => q.t === 'freccia' && (!tinta || q.tinta === tinta));
const D = FP.DATI_P10A;
const numeri = (chiave, l) => A.numeriIn(DICT[l][chiave], l);
const centro = (q) => ({ x: q.punti.reduce((s, p) => s + p.x, 0) / q.punti.length, y: q.punti.reduce((s, p) => s + p.y, 0) / q.punti.length });
const gradi = (v) => (Math.atan2(v.y, v.x) * 180) / Math.PI;
const fraAngoli = (a, b) => { const d = Math.abs(gradi(a) - gradi(b)) % 360; return d > 180 ? 360 - d : d; };
// Le metà dei magneti disegnati: la nord è rossa chiara, la sud azzurra.
const meta = (nome) => grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && q.bordo === 'base' && (q.riempi === 'pienoRosso' || q.riempi === 'pieno'))
  .map((q) => ({ polo: q.riempi === 'pienoRosso' ? 'N' : 'S', c: centro(q), x0: Math.min(...q.punti.map((p) => p.x)), x1: Math.max(...q.punti.map((p) => p.x)), q }));
// I magneti di una riga, da sinistra a destra: ognuno è una metà N e una metà S che si toccano.
function magnetiInRiga(nome, y) {
  const mm = meta(nome).filter((m) => vic(m.c.y, y, 0.6)).sort((a, b) => a.c.x - b.c.x);
  assert.equal(mm.length % 2, 0, `${nome}: metà a coppie nella riga ${y}`);
  const out = [];
  for (let i = 0; i < mm.length; i += 2) {
    const [a, b] = [mm[i], mm[i + 1]];
    assert.ok(vic(a.x1, b.x0, 0.11), `${nome}: le due metà si toccano`);
    assert.notEqual(a.polo, b.polo, `${nome}: un nord e un sud per magnete`);
    out.push({ sinistra: a.polo, destra: b.polo, x0: a.x0, x1: b.x1 });
  }
  return out;
}
// Il campo di più poli puntiformi (nord +1, sud −1), scritto di nuovo qui: B = Σ q · (P − C) : |P − C|³.
function B(poli, p) {
  let x = 0, y = 0;
  for (const { c, q } of poli) {
    const dx = p.x - c.x, dy = p.y - c.y, r3 = (dx * dx + dy * dy) ** 1.5;
    x += (q * dx) / r3; y += (q * dy) / r3;
  }
  return { x, y };
}
// I poli di una sbarra orizzontale, rientrati di « dentro » dalle estremità, ricavati qui dai numeri dei DATI.
const poliSbarra = (cx, cy, lungo, nordADestra, dentro) => {
  const s = (nordADestra ? 1 : -1) * (lungo / 2 - dentro);
  return [{ c: { x: cx + s, y: cy }, q: 1 }, { c: { x: cx - s, y: cy }, q: -1 }];
};
// Ogni tratto di ogni linea di campo va nella direzione del campo ricalcolato (entro la tolleranza), e la punta di freccia
// della linea guarda nel verso del campo.
function lineeTangenti(nome, poli, tolleranza) {
  const linee = grezze(nome).filter((q) => q.t === 'poly' && q.bordo === 'arancio' && q.chiusa === false);
  for (const l of linee) {
    const pp = l.punti;
    for (let i = 0; i + 1 < pp.length; i++) {
      const a = pp[i], b = pp[i + 1];
      if (Math.hypot(b.x - a.x, b.y - a.y) < 1.5) continue;
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const d = fraAngoli({ x: b.x - a.x, y: b.y - a.y }, B(poli, m));
      assert.ok(d < tolleranza, `${nome}: tratto in (${m.x.toFixed(1)}; ${m.y.toFixed(1)}) storto di ${d.toFixed(1)}°`);
    }
  }
  for (const f of frecce(nome, 'arancio')) {
    const d = fraAngoli({ x: f.a.x - f.da.x, y: f.a.y - f.da.y }, B(poli, f.da));
    assert.ok(d < tolleranza, `${nome}: freccia in (${f.da.x}; ${f.da.y}) storta di ${d.toFixed(1)}°`);
  }
  return linee;
}

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('i poli: dove si guardano un nord e un sud le frecce verdi vanno una verso l’altra, con due poli uguali le frecce rosse si allontanano; la scritta dice quali poli sono', () => {
  const nome = 'fis-p10-poli';
  for (const rg of D.poli.righe) {
    const [a, b] = magnetiInRiga(nome, rg.y);
    const faccia = [a.destra, b.sinistra];
    const attrazione = faccia[0] !== faccia[1];
    const ff = frecce(nome).filter((q) => vic(q.da.y, rg.y));
    assert.equal(ff.length, 2);
    for (const f of ff) {
      assert.equal(f.tinta, attrazione ? 'verde' : 'rosso');
      const verso = Math.sign(f.a.x - f.da.x);
      const delMagnetePrimo = f.da.x < 200;
      // Attrazione: quella di sinistra va a destra e viceversa. Repulsione: al contrario.
      assert.equal(verso, (delMagnetePrimo === attrazione) ? 1 : -1, `riga ${rg.y}`);
      assert.ok(attrazione ? f.da.x > a.x1 && f.da.x < b.x0 : f.da.x < a.x0 || f.da.x > b.x1, 'le frecce partono dal lato giusto');
    }
    const atteso = attrazione ? 'fis.p10.attraggono' : faccia[0] === 'N' ? 'fis.p10.respingonoN' : 'fis.p10.respingonoS';
    assert.equal(testi(nome).find((q) => q.chiave && vic(q.p.y, rg.y + 30)).chiave, atteso);
  }
  // Le tre righe mostrano tutti e tre i casi: nord-sud, nord-nord, sud-sud.
  assert.deepEqual(D.poli.righe.map((r) => r.chiave).sort(), ['fis.p10.attraggono', 'fis.p10.respingonoN', 'fis.p10.respingonoS']);
});

test('i materiali: ferro, acciaio, nichel e cobalto nelle caselle verdi degli attirati; alluminio, rame, plastica e acqua in quelle senza colore', () => {
  const nome = 'fis-p10-materiali';
  const caselle = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && (q.bordo === 'verde' || q.bordo === 'tenue'));
  assert.equal(caselle.length, 8);
  const dentroDi = (q) => testi(nome).find((t) => t.chiave && t.p.x > Math.min(...q.punti.map((p) => p.x)) && t.p.x < Math.max(...q.punti.map((p) => p.x)) && t.p.y > Math.min(...q.punti.map((p) => p.y)) && t.p.y < Math.max(...q.punti.map((p) => p.y))).chiave;
  const verdi = caselle.filter((q) => q.riempi === 'pienoVerde').map(dentroDi).sort();
  const vuote = caselle.filter((q) => q.riempi === undefined).map(dentroDi).sort();
  assert.deepEqual(verdi, ['fis.p10.acciaio', 'fis.p10.cobalto', 'fis.p10.ferro', 'fis.p10.nichel']);
  assert.deepEqual(vuote, ['fis.p10.acqua', 'fis.p10.alluminio', 'fis.p10.plastica', 'fis.p10.rame']);
  // Le intestazioni stanno sopra la colonna giusta.
  const x = (k) => testi(nome).find((t) => t.chiave === k).p.x;
  assert.ok(x('fis.p10.attirati') < 200 && x('fis.p10.nonAttirati') > 200);
  assert.ok(caselle.filter((q) => q.riempi === 'pienoVerde').every((q) => centro(q).x < 200));
});

test('i magneti elementari: nel ferro non magnetizzato 15 frecce in disordine (la loro somma è quasi nulla), in quello magnetizzato 15 frecce tutte verso il nord, a destra', () => {
  const nome = 'fis-p10-domini';
  const [sx, dx] = D.domini.sbarre;
  const inSbarra = (s) => frecce(nome, 'rosso').filter((f) => f.da.x > s.x0 && f.a.x < s.x1 && f.da.x < s.x1 && f.a.x > s.x0 && f.da.y > D.domini.y0 && f.da.y < D.domini.y1);
  const a = inSbarra(sx);
  const b = inSbarra(dx);
  assert.equal(a.length, D.domini.colonne * D.domini.righe);
  assert.equal(b.length, D.domini.colonne * D.domini.righe);
  const somma = (ff) => ff.reduce((s, f) => { const l = Math.hypot(f.a.x - f.da.x, f.a.y - f.da.y); return { x: s.x + (f.a.x - f.da.x) / l, y: s.y + (f.a.y - f.da.y) / l }; }, { x: 0, y: 0 });
  const sa = somma(a);
  assert.ok(Math.hypot(sa.x, sa.y) / a.length < 0.35, `in disordine: ${(Math.hypot(sa.x, sa.y) / a.length).toFixed(2)}`);
  for (const f of b) assert.ok(vic(f.da.y, f.a.y) && f.a.x > f.da.x, 'tutte verso destra');
  const sb = somma(b);
  assert.ok(vic(Math.hypot(sb.x, sb.y) / b.length, 1), 'allineate');
  // Sotto la sbarra magnetizzata: S a sinistra, N a destra, dove puntano le frecce.
  const S = testi(nome).find((q) => q.testo === 'S');
  const N = testi(nome).find((q) => q.testo === 'N');
  assert.ok(S.p.x < N.p.x && S.p.x > dx.x0 && N.p.x < dx.x1);
});

test('il magnete spezzato: 1, poi 2, poi 4 magneti, ognuno con la sua S a sinistra e la sua N a destra; ogni nord guarda il sud del pezzo dopo', () => {
  const nome = 'fis-p10-spezzato';
  const conti = D.spezzato.righe.map((rg) => {
    const mm = magnetiInRiga(nome, rg.y);
    for (const m of mm) assert.deepEqual([m.sinistra, m.destra], ['S', 'N']);
    for (let i = 0; i + 1 < mm.length; i++) assert.ok(mm[i].x1 < mm[i + 1].x0, 'i pezzi sono separati');
    return mm.length;
  });
  assert.deepEqual(conti, [1, 2, 4]);
  // I pezzi di ogni riga coprono insieme la stessa lunghezza del magnete intero.
  const lunghezze = D.spezzato.righe.map((rg) => rg.pezzi.reduce((s, [a, b]) => s + b - a, 0));
  assert.ok(lunghezze.every((l) => l === lunghezze[0]));
});

test('le linee di campo del magnete a sbarra: ogni tratto è tangente al campo ricalcolato qui, nessuna linea entra nel magnete, le linee escono dal nord ed entrano nel sud; ogni ago punta nel verso del campo', () => {
  const nome = 'fis-p10-linee';
  const L = D.linee;
  const { c, lungo, alto } = L.magnete;
  const poli = poliSbarra(c.x, c.y, lungo, true, L.dentro);
  const linee = lineeTangenti(nome, poli, 8);
  assert.equal(linee.length, L.partenze.length + 1);
  const box = { x0: c.x - lungo / 2, x1: c.x + lungo / 2, y0: c.y - alto / 2, y1: c.y + alto / 2 };
  const dentro = (p) => p.x > box.x0 + 0.2 && p.x < box.x1 - 0.2 && p.y > box.y0 + 0.2 && p.y < box.y1 - 0.2;
  const sulBordoMagnete = (p) => p.x >= box.x0 - 0.2 && p.x <= box.x1 + 0.2 && p.y >= box.y0 - 0.2 && p.y <= box.y1 + 0.2;
  const sulBordoFigura = (p) => vic(p.x, L.riquadro.x0, 0.11) || vic(p.x, L.riquadro.x1, 0.11) || vic(p.y, L.riquadro.y0, 0.11) || vic(p.y, L.riquadro.y1, 0.11);
  for (const l of linee) {
    for (const p of l.punti) assert.ok(!dentro(p), 'fuori dal magnete');
    const [a, z] = [l.punti[0], l.punti[l.punti.length - 1]];
    // Ogni linea comincia sulla metà nord (o sul bordo della figura) e finisce sulla metà sud (o sul bordo della figura).
    assert.ok((sulBordoMagnete(a) && a.x > c.x) || sulBordoFigura(a), 'parte dal nord');
    assert.ok((sulBordoMagnete(z) && z.x < c.x) || sulBordoFigura(z), 'arriva al sud');
  }
  // Le linee chiuse, quelle che vanno dal nord al sud, sono 8; le due sull'asse vanno da destra fuori e da fuori al sud.
  assert.equal(linee.filter((l) => sulBordoMagnete(l.punti[0]) && sulBordoMagnete(l.punti[l.punti.length - 1])).length, 8);
  // Gli aghi: la punta rossa guarda dove va il campo.
  const rossi = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'rosso');
  const grigi = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'grigio');
  assert.equal(rossi.length, L.aghi.length);
  for (const q of L.aghi) {
    const r = rossi.find((x) => vic(x.punti[1].x + x.punti[2].x, 2 * q.x, 0.25) && vic(x.punti[1].y + x.punti[2].y, 2 * q.y, 0.25));
    const g = grigi.find((x) => vic(x.punti[1].x + x.punti[2].x, 2 * q.x, 0.25) && vic(x.punti[1].y + x.punti[2].y, 2 * q.y, 0.25));
    assert.ok(r && g, `l’ago in (${q.x}; ${q.y})`);
    const dir = { x: r.punti[0].x - g.punti[0].x, y: r.punti[0].y - g.punti[0].y };
    assert.ok(fraAngoli(dir, B(poli, q)) < 2, `ago in (${q.x}; ${q.y})`);
  }
});

test('due magneti: con nord davanti a sud ogni linea va dal nord di sinistra al sud di destra; con nord davanti a nord nessuna linea passa da un magnete all’altro', () => {
  const nome = 'fis-p10-due-magneti';
  const M = D.dueMagneti;
  const linee = grezze(nome).filter((q) => q.t === 'poly' && q.bordo === 'arancio' && q.chiusa === false);
  for (const [pan, attrazione] of [[M.sopra, true], [M.sotto, false]]) {
    const poli = [...poliSbarra(M.xa, pan.y, M.lungo, true, M.dentro), ...poliSbarra(M.xb, pan.y, M.lungo, pan.nordB === 0, M.dentro)];
    const qui = linee.filter((l) => l.punti.every((p) => p.y >= pan.riquadro.y0 - 0.2 && p.y <= pan.riquadro.y1 + 0.2));
    // Le linee di questo pannello, tangenti al campo dei quattro poli ricalcolato qui.
    for (const l of qui) for (let i = 0; i + 1 < l.punti.length; i++) {
      const a = l.punti[i], b = l.punti[i + 1];
      if (Math.hypot(b.x - a.x, b.y - a.y) < 1.5) continue;
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      assert.ok(fraAngoli({ x: b.x - a.x, y: b.y - a.y }, B(poli, m)) < 8, `tratto in (${m.x.toFixed(1)}; ${m.y.toFixed(1)})`);
    }
    const nelMagnete = (p, cx) => Math.abs(p.x - cx) <= M.lungo / 2 + 0.2 && Math.abs(p.y - pan.y) <= M.alto / 2 + 0.2;
    const ponti = qui.filter((l) => {
      const [a, z] = [l.punti[0], l.punti[l.punti.length - 1]];
      return (nelMagnete(a, M.xa) && nelMagnete(z, M.xb)) || (nelMagnete(a, M.xb) && nelMagnete(z, M.xa));
    });
    if (attrazione) {
      assert.equal(qui.length, pan.partenze.length);
      assert.equal(ponti.length, qui.length, 'ogni linea va da un magnete all’altro');
      for (const l of qui) assert.ok(l.punti[0].x < l.punti[l.punti.length - 1].x, 'dal nord di sinistra al sud di destra');
    } else {
      assert.equal(qui.length, 2 * pan.partenze.length);
      assert.equal(ponti.length, 0, 'nessuna linea passa da un magnete all’altro');
      // Nel punto in mezzo fra i due nord il campo si annulla: le linee non lo attraversano.
      const zero = B(poli, { x: (M.xa + M.xb) / 2, y: pan.y });
      assert.ok(Math.hypot(zero.x, zero.y) < 1e-12);
    }
  }
});

test('la Terra: asse magnetico inclinato di 11° su quello di rotazione; nel magnete interno il sud sta verso il polo nord geografico; fuori dal globo le linee sono quelle di un dipolo e all’equatore puntano verso nord', () => {
  const nome = 'fis-p10-terra';
  const T = D.terra;
  const tratti = grezze(nome).filter((q) => q.t === 'linea' && q.tratteggio);
  const rot = tratti.filter((q) => q.tinta === 'base');
  const mag = tratti.filter((q) => q.tinta === 'viola');
  assert.equal(rot.length, 2);
  assert.equal(mag.length, 2);
  for (const q of rot) assert.ok(vic(q.da.x, T.c.x) && vic(q.a.x, T.c.x), 'l’asse di rotazione è verticale');
  const alto = mag.find((q) => q.a.y < T.c.y);
  const inclin = (Math.atan2(alto.da.x - alto.a.x, alto.da.y - alto.a.y) * 180) / Math.PI;
  assert.ok(vic(Math.abs(inclin), T.inclinazione, 0.3), `inclinazione ${inclin}`);
  assert.equal(testi(nome).find((q) => q.testo.endsWith('°')).testo, `${T.inclinazione}°`);
  // Il magnete: la metà sud più in alto della metà nord, e lungo l'asse inclinato.
  const mm = meta(nome);
  const sud = mm.find((m) => m.polo === 'S');
  const nord = mm.find((m) => m.polo === 'N');
  assert.ok(sud.c.y < T.c.y && nord.c.y > T.c.y, 'il sud del magnete guarda il nord geografico');
  const asse = { x: alto.a.x - T.c.x, y: alto.a.y - T.c.y };
  assert.ok(fraAngoli({ x: sud.c.x - nord.c.x, y: sud.c.y - nord.c.y }, asse) < 0.5);
  // La scritta del polo nord magnetico sta accanto all'asse inclinato, in alto.
  const pm = testi(nome).find((q) => q.chiave === 'fis.p10.nordMagn');
  assert.ok(Math.hypot(pm.p.x - alto.a.x, pm.p.y - alto.a.y) < 20 && pm.p.x < alto.a.x);
  // Le linee: fuori dal globo, e in coordinate dell'asse magnetico r = L · R · sin²θ per uno dei valori di L.
  const linee = grezze(nome).filter((q) => q.t === 'poly' && q.bordo === 'arancio');
  assert.equal(linee.length, 2 * T.gusci.length);
  const u = { x: asse.x / Math.hypot(asse.x, asse.y), y: asse.y / Math.hypot(asse.x, asse.y) };
  for (const l of linee) {
    const Ls = l.punti.map((p) => {
      const d = { x: p.x - T.c.x, y: p.y - T.c.y };
      const r = Math.hypot(d.x, d.y);
      assert.ok(r >= T.R - 0.2, 'fuori dal globo');
      const cos = (d.x * u.x + d.y * u.y) / r;
      return r / (T.R * (1 - cos * cos));
    });
    const L0 = T.gusci.find((g) => vic(Ls[Math.floor(Ls.length / 2)], g, 0.02));
    assert.ok(L0, 'una linea di dipolo');
    for (const x of Ls.slice(1, -1)) assert.ok(vic(x, L0, 0.02 * L0), `r = L · R · sin²θ con L = ${L0}`);
  }
  // All'equatore magnetico le frecce vanno lungo l'asse, verso il polo che sta in alto (verso nord).
  for (const f of frecce(nome, 'arancio')) assert.ok(fraAngoli({ x: f.a.x - f.da.x, y: f.a.y - f.da.y }, u) < 1);
});

test('la declinazione: la linea verde del nord della carta è verticale; l’ago punta a destra (est) dell’angolo disegnato; la scritta dà 3,7° a Lugano nel 2027 in ogni lingua', () => {
  const nome = 'fis-p10-declinazione';
  const Dc = D.declinazione;
  const [verde] = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'verde');
  assert.ok(vic(verde.da.x, verde.a.x) && verde.a.y < verde.da.y, 'nord geografico verso l’alto');
  const [r] = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'rosso');
  const [g] = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'grigio');
  const dir = { x: r.punti[0].x - g.punti[0].x, y: r.punti[0].y - g.punti[0].y };
  assert.ok(dir.x > 0, 'verso est');
  assert.ok(vic(fraAngoli(dir, { x: 0, y: -1 }), Dc.disegnato, 0.2));
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p10.lugano', l), [2027, Dc.vero], l);
  // La lettera dell'est sta a destra e quella dell'ovest a sinistra; in tedesco est è O e ovest è W.
  const x = (k) => testi(nome).find((q) => q.chiave === k).p.x;
  assert.ok(x('fis.p10.est') > Dc.c.x && x('fis.p10.ovest') < Dc.c.x);
  assert.deepEqual(LINGUE.map((l) => DICT[l]['fis.p10.est'] + DICT[l]['fis.p10.ovest']), ['EO', 'EO', 'OW', 'EW']);
  // Il valore vero è piccolo, e il disegno dice che l'angolo è ingrandito.
  assert.ok(Dc.disegnato > Dc.vero && testi(nome).some((q) => q.chiave === 'fis.p10.ingrandito'));
});

// ---------------------------------------------------------------------------
// Lezioni 5–8: le regole fisiche ricalcolate qui, in coordinate matematiche (y verso l'alto, z verso chi guarda)
// ---------------------------------------------------------------------------
const DB = FP.DATI_P10B;
// Da SVG (y in basso) a vettore matematico, e ritorno.
const mat = (v) => ({ x: v.x, y: -v.y, z: 0 });
const svg = (v) => ({ x: v.x, y: -v.y });
const vettore = (f) => ({ x: f.a.x - f.da.x, y: f.a.y - f.da.y });
const perVett = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const ENTRA = { x: 0, y: 0, z: -1 };
// Le sezioni dei fili visti di punta: un cerchio ocra chiaro; con il punto (corrente verso chi guarda, +1) o con la croce (−1).
function sezioni(nome) {
  const pp = grezze(nome);
  return pp.filter((q) => q.t === 'cerchio' && q.riempi === 'pienoOcra' && q.bordo === 'base' && q.r > 5 && q.r < 12).map((q) => {
    const punto = pp.some((k) => k.t === 'cerchio' && k.r < 3 && vic(k.c.x, q.c.x, 0.11) && vic(k.c.y, q.c.y, 0.11));
    const croce = pp.filter((k) => k.t === 'linea' && vic((k.da.x + k.a.x) / 2, q.c.x, 0.11) && vic((k.da.y + k.a.y) / 2, q.c.y, 0.11)).length === 2;
    assert.ok(punto !== croce, `${nome}: la sezione in (${q.c.x}; ${q.c.y}) ha il punto o la croce`);
    return { c: q.c, s: punto ? 1 : -1 };
  });
}
// Il campo di fili lunghi e diritti perpendicolari al foglio: B ∝ s · ẑ × r : r², sommato (legge di Biot e Savart nel piano).
function campoFili(fili, p) {
  let x = 0, y = 0;
  for (const f of fili) {
    const r = mat({ x: p.x - f.c.x, y: p.y - f.c.y }), r2 = r.x * r.x + r.y * r.y;
    const b = perVett({ x: 0, y: 0, z: f.s }, r);
    x += b.x / r2; y += b.y / r2;
  }
  return svg({ x, y });
}

test('Ørsted: senza corrente l’ago punta a nord lungo il filo; con la corrente verso nord in un filo sopra l’ago, il campo del filo sotto di sé va a ovest e l’ago gira a ovest di atan(2,75) ≈ 70°', () => {
  const pp = grezze('fis-p10-oersted');
  const D = DB.oersted;
  const idxFilo = [];
  D.bussole.forEach((c, k) => {
    const rosso = pp.find((q) => q.t === 'poly' && q.riempi === 'rosso' && Math.hypot(centro(q).x - c.x, centro(q).y - c.y) < D.r);
    const idxAgo = pp.indexOf(rosso);
    const dir = { x: centro(rosso).x - c.x, y: centro(rosso).y - c.y };
    let atteso = { x: 0, y: -1 }; // il nord della carta è in alto
    if (k === 1) {
      // La corrente va verso nord (freccia rossa) e il filo sta sopra l'ago: il punto dell'ago è sotto il filo (verso −z).
      const I = vettore(frecce('fis-p10-oersted', 'rosso')[0]);
      assert.ok(I.y < 0 && vic(I.x, 0), 'la corrente va verso nord');
      const bFilo = svg(perVett(mat(I), ENTRA)); // I × r̂, con r̂ dal filo all'ago = −ẑ
      assert.ok(bFilo.x < 0 && vic(bFilo.y, 0), 'sotto il filo il campo va verso ovest');
      const l = Math.hypot(bFilo.x, bFilo.y);
      atteso = { x: (D.rapporto * bFilo.x) / l, y: -1 };
    }
    assert.ok(fraAngoli(dir, atteso) < 1, `bussola ${k + 1}: ago storto di ${fraAngoli(dir, atteso).toFixed(2)}°`);
    const filo = pp.findIndex((q) => q.t === 'linea' && q.tinta === 'ocra' && vic(q.da.x, c.x) && vic(q.a.x, c.x) && q.da.y < c.y - D.r && q.a.y > c.y + D.r);
    assert.ok(filo > idxAgo, `bussola ${k + 1}: il filo è disegnato sopra l’ago`);
    idxFilo.push(filo);
  });
  const dev = fraAngoli({ x: -D.rapporto, y: -1 }, { x: 0, y: -1 });
  assert.ok(vic(dev, (Math.atan(D.rapporto) * 180) / Math.PI, 1e-9) && dev > 69 && dev < 71);
  assert.equal(testi('fis-p10-oersted').filter((q) => q.testo === 'N').length, 2);
});

test('il filo diritto: cerchi con il filo al centro, sempre più distanziati; con la corrente verso di te girano in senso antiorario, lontano da te in senso orario (regola della mano destra ricalcolata)', () => {
  const D = DB.filo;
  const sez = sezioni('fis-p10-filo');
  assert.equal(sez.length, 2);
  for (const s of sez) {
    const cerchi = grezze('fis-p10-filo').filter((q) => q.t === 'cerchio' && q.bordo === 'arancio' && vic(q.c.x, s.c.x) && vic(q.c.y, s.c.y)).map((q) => q.r).sort((a, b) => a - b);
    assert.equal(cerchi.length, D.raggi.length);
    for (let i = 2; i < cerchi.length; i++) assert.ok(cerchi[i] - cerchi[i - 1] > cerchi[i - 1] - cerchi[i - 2], 'gli spazi crescono');
    const ff = frecce('fis-p10-filo', 'arancio').filter((f) => Math.abs(f.da.x - s.c.x) < 100);
    assert.equal(ff.length, 2 * cerchi.length);
    for (const f of ff) {
      const m = { x: (f.da.x + f.a.x) / 2, y: (f.da.y + f.a.y) / 2 };
      const b = campoFili([s], m);
      assert.ok(fraAngoli(vettore(f), b) < 2, `freccia in (${m.x.toFixed(1)}; ${m.y.toFixed(1)}) storta di ${fraAngoli(vettore(f), b).toFixed(1)}°`);
      // Antiorario sullo schermo: ẑ · (r × v) > 0 in coordinate matematiche.
      const giro = perVett(mat({ x: m.x - s.c.x, y: m.y - s.c.y }), mat(vettore(f))).z;
      assert.equal(Math.sign(giro), s.s, s.s > 0 ? 'verso di te: antiorario' : 'lontano da te: orario');
    }
  }
});

test('la bobina: sopra la corrente esce dal foglio, sotto entra; il campo dei fili, sommato qui, dentro la bobina va verso destra, dove c’è la N; fuori le linee vanno dal nord al sud, tangenti al campo di due poli', () => {
  const D = DB.bobina;
  const sez = sezioni('fis-p10-bobina');
  assert.equal(sez.length, 2 * D.spire);
  for (const s of sez) assert.equal(s.s, s.c.y < (D.yAlto + D.yBasso) / 2 ? 1 : -1);
  const cx = (D.x0 + D.x1) / 2, cy = (D.yAlto + D.yBasso) / 2;
  const b = campoFili(sez, { x: cx, y: cy });
  assert.ok(b.x > 0 && Math.abs(b.y) < 1e-9 * Math.abs(b.x), 'al centro il campo va verso destra');
  const n = testi('fis-p10-bobina').find((q) => q.testo === 'N'), sud = testi('fis-p10-bobina').find((q) => q.testo === 'S');
  assert.ok(n.p.x > D.x1 && sud.p.x < D.x0, 'la N dove escono le linee, a destra');
  const dentro = frecce('fis-p10-bobina', 'arancio').filter((f) => f.da.y > D.yAlto && f.da.y < D.yBasso);
  assert.equal(dentro.length, D.dentro.length);
  for (const f of dentro) assert.ok(fraAngoli(vettore(f), campoFili(sez, f.da)) < 3);
  // Fuori: la bobina come una sbarra con i poli rientrati di « dentro ».
  const poli = poliSbarra(cx, cy, D.x1 - D.x0, true, D.poli.dentro);
  const fuori = grezze('fis-p10-bobina').filter((q) => q.t === 'poly' && q.bordo === 'arancio' && q.chiusa === false && q.punti.every((p) => p.y <= D.yAlto - D.rFilo + 0.6 || p.y >= D.yBasso + D.rFilo - 0.6));
  assert.equal(fuori.length, D.partenze.length);
  for (const l of fuori) {
    const a = l.punti[0], z = l.punti[l.punti.length - 1];
    assert.ok(a.x > cx && z.x < cx, 'dal lato nord al lato sud');
    for (let i = 0; i + 1 < l.punti.length; i++) {
      const p = l.punti[i], q = l.punti[i + 1];
      if (Math.hypot(q.x - p.x, q.y - p.y) < 1.5) continue;
      const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      assert.ok(fraAngoli({ x: q.x - p.x, y: q.y - p.y }, B(poli, m)) < 6);
    }
  }
  for (const f of frecce('fis-p10-bobina', 'arancio').filter((f) => !dentro.includes(f))) assert.ok(fraAngoli(vettore(f), B(poli, f.da)) < 6);
});

test('il relè: nessun filo del circuito di comando tocca un filo del circuito della lampada; la bobina avvolge il nucleo; l’ancora è attirata sul nucleo e i contatti si toccano; interruttore chiuso e lampadina accesa', () => {
  const D = DB.rele;
  const pp = grezze('fis-p10-rele');
  const fili = pp.filter((q) => q.t === 'poly' && q.bordo === 'base' && q.spessore === 2 && q.chiusa === false);
  assert.equal(fili.length, 6);
  const tratti = (q) => q.punti.slice(1).map((p, i) => [q.punti[i], p]);
  const distSeg = (p, [a, b]) => {
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)) : 0;
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  };
  // Due fili staccati: nessun vertice di uno a meno di 3 unità da un tratto dell'altro, e viceversa.
  for (let i = 0; i < fili.length; i++) for (let j = i + 1; j < fili.length; j++) {
    const d = Math.min(...fili[i].punti.flatMap((p) => tratti(fili[j]).map((t) => distSeg(p, t))), ...fili[j].punti.flatMap((p) => tratti(fili[i]).map((t) => distSeg(p, t))));
    assert.ok(d > 3, `i fili ${i} e ${j} si toccano`);
  }
  // I fili che toccano la bobina sono tutti a sinistra della metà; quelli del perno e del contatto fisso tutti a destra.
  const [x0, y0, x1, y1] = D.nucleo;
  const finali = fili.map((q) => [q.punti[0], q.punti[q.punti.length - 1]]);
  const allaBobina = finali.filter((e) => e.some((p) => vic(p.x, x0 - 4) && p.y >= y0 && p.y <= y1));
  const alPerno = finali.filter((e) => e.some((p) => vic(p.x, D.perno.x) && vic(p.y, D.perno.y)));
  const alContatto = finali.filter((e) => e.some((p) => vic(p.x, D.fisso.x) && vic(p.y, D.fisso.y + D.rContatto)));
  assert.equal(allaBobina.length, 2);
  assert.equal(alPerno.length, 1);
  assert.equal(alContatto.length, 1);
  const spire = pp.filter((q) => q.t === 'linea' && q.tinta === 'rosso' && Math.hypot(q.a.x - q.da.x, q.a.y - q.da.y) > 30); // i + delle pile sono corti
  assert.ok(spire.length >= 4);
  for (const q of spire) assert.ok(Math.min(q.da.x, q.a.x) < x0 && Math.max(q.da.x, q.a.x) > x1 && q.da.y > y0 && q.da.y < y1, 'ogni spira attraversa il nucleo');
  const ancora = pp.find((q) => q.t === 'linea' && q.spessore === 4);
  assert.ok(vic(ancora.da.x, D.perno.x) && vic(ancora.a.x, D.mobile.x));
  const yAncora = (x) => ancora.da.y + ((x - ancora.da.x) * (ancora.a.y - ancora.da.y)) / (ancora.a.x - ancora.da.x);
  assert.ok(y0 - yAncora(x1) > 0 && y0 - Math.max(yAncora(x0), yAncora(x1)) < 7, 'l’ancora sta appena sopra il nucleo');
  assert.ok(Math.hypot(D.fisso.x - D.mobile.x, D.fisso.y - D.mobile.y) <= 2 * D.rContatto + 1.5, 'i contatti si toccano');
  const leva = pp.find((q) => q.t === 'linea' && q.spessore === 2.4);
  assert.ok(vic(leva.a.y, leva.da.y), 'interruttore chiuso');
  assert.ok(pp.some((q) => q.t === 'cerchio' && q.riempi === 'pienoOcra' && vic(q.c.x, D.lampada.lampadina.x)), 'lampadina accesa');
});

test('la forza di Lorentz: con il campo che entra nel foglio, F = I · ℓ × B spinge il filo in alto e F = q · v × B piega la carica positiva verso il centro della sua traiettoria circolare', () => {
  const pp = grezze('fis-p10-lorentz');
  const D = DB.lorentz;
  const croci = pp.filter((q) => q.t === 'path' && q.bordo === 'tenue');
  assert.equal(croci.length, 2);
  for (const q of croci) assert.ok((q.d.match(/M/g) || []).length >= 60, 'tante crocette: un campo uniforme che entra nel foglio');
  const I = vettore(frecce('fis-p10-lorentz', 'rosso')[0]);
  const verdi = frecce('fis-p10-lorentz', 'verde');
  const fFilo = verdi.find((f) => vic(f.da.y, D.filo.y));
  assert.ok(fraAngoli(vettore(fFilo), svg(perVett(mat(I), ENTRA))) < 1e-6, 'forza sul filo');
  const q = D.carica;
  const traiettoria = pp.find((k) => k.t === 'poly' && k.bordo === 'blu' && k.tratteggio);
  const piu = pp.find((k) => k.t === 'cerchio' && k.riempi === 'pienoRosso');
  assert.ok(piu && pp.filter((k) => k.t === 'linea' && k.tinta === 'rosso').length === 2, 'la carica è positiva');
  const v = vettore(frecce('fis-p10-lorentz', 'blu')[0]);
  const fq = verdi.find((f) => f !== fFilo);
  assert.ok(fraAngoli(vettore(fq), svg(perVett(mat(v), ENTRA))) < 0.5, 'forza sulla carica');
  // Il centro della traiettoria, ricavato da tre suoi punti, è nella direzione della forza; la carica sta sulla traiettoria.
  const [a, m, z] = [traiettoria.punti[0], traiettoria.punti[Math.floor(traiettoria.punti.length / 2)], traiettoria.punti[traiettoria.punti.length - 1]];
  const d = 2 * (a.x * (m.y - z.y) + m.x * (z.y - a.y) + z.x * (a.y - m.y));
  const ux = ((a.x ** 2 + a.y ** 2) * (m.y - z.y) + (m.x ** 2 + m.y ** 2) * (z.y - a.y) + (z.x ** 2 + z.y ** 2) * (a.y - m.y)) / d;
  const uy = ((a.x ** 2 + a.y ** 2) * (z.x - m.x) + (m.x ** 2 + m.y ** 2) * (a.x - z.x) + (z.x ** 2 + z.y ** 2) * (m.x - a.x)) / d;
  const R = Math.hypot(a.x - ux, a.y - uy);
  for (const p of traiettoria.punti) assert.ok(Math.abs(Math.hypot(p.x - ux, p.y - uy) - R) < 0.2);
  assert.ok(Math.abs(Math.hypot(piu.c.x - ux, piu.c.y - uy) - R) < 0.3);
  assert.ok(fraAngoli(vettore(fq), { x: ux - piu.c.x, y: uy - piu.c.y }) < 0.5, 'la forza punta al centro');
  assert.ok(Math.abs(fraAngoli(v, { x: ux - piu.c.x, y: uy - piu.c.y }) - 90) < 0.5, 'la velocità è perpendicolare al raggio');
  assert.ok(vic(R, q.R, 0.2));
});

test('l’aurora: le linee del campo terrestre sono quelle di un dipolo; le zone verdi stanno a 67° ± 3° di latitudine, a nord e a sud; la particella arriva dal lato del Sole e scende verso la zona nord; la Svizzera, a 46°, ne resta fuori', () => {
  const D = DB.aurora;
  const { c, R } = D;
  const pp = grezze('fis-p10-aurora');
  const globo = pp.find((q) => q.t === 'cerchio' && q.riempi === 'pienoVerde');
  assert.ok(vic(globo.c.x, c.x, 0.11) && vic(globo.c.y, c.y, 0.11) && globo.r === R);
  const lat = (p) => (Math.asin(Math.max(-1, Math.min(1, (c.y - p.y) / Math.hypot(p.x - c.x, p.y - c.y)))) * 180) / Math.PI;
  const linee = pp.filter((q) => q.t === 'poly' && q.bordo === 'arancio');
  assert.equal(linee.length, 2 * D.L.length);
  for (const l of linee) {
    const Ls = l.punti.map((p) => { const r = Math.hypot(p.x - c.x, p.y - c.y), s = Math.abs(p.x - c.x) / r; return r / (R * s * s); });
    const L = Ls[Math.floor(Ls.length / 2)];
    assert.ok(D.L.some((k) => vic(k, L, 0.01)));
    for (const k of Ls) assert.ok(Math.abs(k - L) * R < 1, 'r = L · R · sin²θ');
  }
  const zone = pp.filter((q) => q.t === 'path' && q.bordo === 'verde').map((q) => {
    const n = q.d.match(/-?\d+(\.\d+)?/g).map(Number);
    return [{ x: n[0], y: n[1] }, { x: n[n.length - 2], y: n[n.length - 1] }];
  });
  assert.equal(zone.length, 4);
  const centri = zone.map(([a, b]) => (lat(a) + lat(b)) / 2);
  for (const z of centri) assert.ok(vic(Math.abs(z), D.zona, 0.2));
  assert.equal(centri.filter((z) => z > 0).length, 2);
  for (const [a, b] of zone) assert.ok(vic(Math.abs(lat(a) - lat(b)), 6, 0.2), 'una fascia larga 6°');
  const sole = frecce('fis-p10-aurora', 'ocra');
  assert.ok(sole.length >= 3 && sole.every((f) => f.a.x > f.da.x && f.a.x < c.x - R), 'il vento solare arriva da sinistra');
  const spirale = pp.find((q) => q.t === 'poly' && q.bordo === 'rosso');
  const piede = spirale.punti[0];
  assert.ok(piede.x < c.x, 'la particella scende dal lato del Sole');
  assert.ok(Math.abs(Math.hypot(piede.x - c.x, piede.y - c.y) - R) < 1.5 && Math.abs(lat(piede) - D.zona) < 1.5, 'e arriva alla zona nord');
  const ch = pp.find((q) => q.t === 'cerchio' && q.riempi === 'rosso');
  assert.ok(Math.abs(Math.hypot(ch.c.x - c.x, ch.c.y - c.y) - R) < 0.2 && vic(lat(ch.c), D.svizzera, 0.2));
  assert.ok(D.svizzera < D.zona - 3);
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p10.svizzera46', l), [46]), assert.deepEqual(numeri('fis.p10.zonaAurore', l), [67]);
});

test('il motore: fra il nord a sinistra e il sud a destra il campo va verso destra; F = I · ℓ × B spinge in alto il lato con la corrente verso di te e in basso l’altro; il momento è antiorario come la freccia viola', () => {
  const D = DB.motore;
  const pp = grezze('fis-p10-motore');
  const nord = meta('fis-p10-motore').find((m) => m.polo === 'N'), sud = meta('fis-p10-motore').find((m) => m.polo === 'S');
  assert.ok(nord.c.x < D.c.x && sud.c.x > D.c.x);
  const campo = frecce('fis-p10-motore', 'arancio');
  assert.ok(campo.length === 2 && campo.every((f) => f.a.x > f.da.x && vic(f.a.y, f.da.y)), 'dal nord al sud');
  const Bm = mat(vettore(campo[0]));
  const sez = sezioni('fis-p10-motore');
  assert.equal(sez.length, 2);
  let momento = 0;
  for (const s of sez) {
    const f = frecce('fis-p10-motore', 'verde').find((k) => vic(k.da.x, s.c.x));
    const atteso = svg(perVett({ x: 0, y: 0, z: s.s }, Bm));
    assert.ok(fraAngoli(vettore(f), atteso) < 1e-6, `forza sul lato in (${s.c.x}; ${s.c.y})`);
    momento += perVett(mat({ x: s.c.x - D.c.x, y: s.c.y - D.c.y }), mat(vettore(f))).z;
  }
  assert.ok(momento > 0, 'momento antiorario');
  const giro = frecce('fis-p10-motore', 'viola')[0];
  const verso = perVett(mat({ x: giro.a.x - D.c.x, y: giro.a.y - D.c.y }), mat(vettore(giro))).z;
  assert.ok(verso > 0, 'la freccia viola gira in senso antiorario');
});

// ---------------------------------------------------------------------------
// Blocco C: induzione, Lenz, fornello, generatore, trasformatore, rete, spettro
// ---------------------------------------------------------------------------
const DC = FP.DATI_P10C;
// L'angolo dell'ago di un galvanometro rispetto alla verticale, positivo se devia a destra (in gradi).
const deviazione = (l) => (Math.atan2(l.a.x - l.da.x, l.da.y - l.a.y) * 180) / Math.PI;

test('l’induzione: con il magnete che entra l’ago devia da una parte, con il magnete fermo resta a zero, con il magnete che esce devia dall’altra, di quanto prima; il nord guarda la bobina e il magnete non la tocca', () => {
  const D = DC.induzione;
  const pp = grezze('fis-p10-induzione');
  const aghi = pp.filter((q) => q.t === 'linea' && q.tinta === 'rosso');
  assert.equal(aghi.length, 3);
  const dev = D.colonne.map((x) => deviazione(aghi.find((a) => vic(a.da.x, x, 0.11))));
  const mezze = meta('fis-p10-induzione');
  const frecceBlu = frecce('fis-p10-induzione', 'blu');
  const avvicina = [];
  D.colonne.forEach((x, k) => {
    const n = mezze.find((m) => m.polo === 'N' && vic(m.c.x, x, 0.6)), s = mezze.find((m) => m.polo === 'S' && vic(m.c.x, x, 0.6));
    assert.ok(n.c.y < s.c.y, 'il nord sta sopra, verso la bobina');
    const spire = pp.filter((q) => q.t === 'linea' && q.tinta === 'ocra' && Math.abs((q.da.x + q.a.x) / 2 - x) < 1);
    assert.equal(spire.length, D.bobina.spire);
    const fondoBobina = Math.max(...spire.flatMap((q) => [q.da.y, q.a.y]));
    const cimaMagnete = Math.min(...n.q.punti.map((p) => p.y));
    assert.ok(cimaMagnete > fondoBobina + 2, 'il magnete resta fuori dalla bobina');
    const f = frecceBlu.filter((q) => Math.abs(q.da.x - x) < 40);
    assert.ok(f.length <= 1);
    avvicina.push(f.length === 0 ? 0 : Math.sign(f[0].da.y - f[0].a.y)); // +1 se la freccia sale verso la bobina
  });
  assert.deepEqual(avvicina, [1, 0, -1]);
  // Il flusso del nord dentro la bobina cresce quando il magnete sale e cala quando scende: l'ago segue il segno della variazione.
  dev.forEach((d, k) => assert.equal(Math.sign(Math.round(d)), avvicina[k], `colonna ${k}: ${d.toFixed(1)}°`));
  assert.ok(vic(dev[0], -dev[2], 0.5) && vic(Math.abs(dev[0]), D.galv.deviazione, 0.5));
});

test('la legge di Lenz: la corrente della bobina, sommata qui con Biot e Savart, fa un campo che si oppone alla variazione del campo del magnete; la faccia da cui esce è la N; la forza sul magnete è opposta alla velocità', () => {
  const D = DC.lenz;
  const tutte = sezioni('fis-p10-lenz');
  const mezze = meta('fis-p10-lenz');
  for (const pan of D.pannelli) {
    const yc = pan.yc;
    const n = mezze.find((m) => m.polo === 'N' && vic(m.c.y, yc, 0.6)), s = mezze.find((m) => m.polo === 'S' && vic(m.c.y, yc, 0.6));
    assert.ok(n.c.x > s.c.x, 'il nord del magnete guarda la bobina, a destra');
    const sez = tutte.filter((q) => Math.abs(q.c.y - yc) < 40);
    assert.equal(sez.length, 2 * D.bobina.spire);
    const cx = (D.bobina.x0 + D.bobina.x1) / 2;
    // Il campo del magnete sull'asse della bobina va verso destra (esce dal nord).
    const poli = poliSbarra((n.x0 + s.x0 + n.x1 + s.x1) / 4, yc, n.x1 - s.x0, true, 8);
    assert.ok(B(poli, { x: cx, y: yc }).x > 0);
    const v = frecce('fis-p10-lenz', 'blu').find((f) => Math.abs(f.da.y - yc) < 40);
    const f = frecce('fis-p10-lenz', 'verde').find((q) => Math.abs(q.da.y - yc) < 40);
    const siAvvicina = v.a.x > v.da.x;
    assert.equal(siAvvicina, pan.moto > 0);
    const b = campoFili(sez, { x: cx, y: yc });
    assert.ok(Math.abs(b.y) < 1e-9 * Math.abs(b.x));
    // Il flusso verso destra cresce se il magnete si avvicina: il campo indotto va allora verso sinistra, e viceversa.
    assert.equal(Math.sign(b.x), siAvvicina ? -1 : 1);
    const lettere = testi('fis-p10-lenz').filter((q) => (q.testo === 'N' || q.testo === 'S') && vic(q.p.y, yc, 0.11) && q.p.x > D.magnete.x + D.magnete.lungo);
    const nBobina = lettere.find((q) => q.testo === 'N'), sBobina = lettere.find((q) => q.testo === 'S');
    if (b.x < 0) assert.ok(nBobina.p.x < D.bobina.x0 && sBobina.p.x > D.bobina.x1);
    else assert.ok(nBobina.p.x > D.bobina.x1 && sBobina.p.x < D.bobina.x0);
    assert.ok(Math.sign(f.a.x - f.da.x) === -Math.sign(v.a.x - v.da.x) && vic(f.a.y, f.da.y), 'la forza si oppone al moto');
  }
});

test('il fornello a induzione: le correnti parassite del fondo vanno al contrario di quelle della bobina sotto; ogni linea arancione è tangente al campo dei fili della bobina, attraversa il fondo e non entra nella pentola; al centro il campo sale', () => {
  const D = DC.fornello;
  const sez = sezioni('fis-p10-fornello');
  const bobina = sez.filter((q) => vic(q.c.y, D.bobina.y, 0.11));
  const parassite = sez.filter((q) => vic(q.c.y, D.parassite.y, 0.11));
  assert.equal(bobina.length, D.bobina.sinistra.length + D.bobina.destra.length);
  assert.equal(parassite.length, D.parassite.sinistra.length + D.parassite.destra.length);
  assert.ok(bobina.every((q) => q.s === (q.c.x < 200 ? 1 : -1)) || bobina.every((q) => q.s === (q.c.x < 200 ? -1 : 1)));
  for (const p of parassite) {
    const vicina = bobina.slice().sort((a, b) => Math.abs(a.c.x - p.c.x) - Math.abs(b.c.x - p.c.x))[0];
    assert.equal(p.s, -vicina.s, `corrente parassita in (${p.c.x}; ${p.c.y})`);
    assert.ok(p.c.y > D.fondo[1] && p.c.y < D.fondo[3], 'dentro il fondo');
  }
  const centro = campoFili(bobina, { x: 200, y: (D.fondo[1] + D.fondo[3]) / 2 });
  assert.ok(centro.y < 0 && Math.abs(centro.x) < 1e-9, 'al centro il campo sale verso la pentola');
  const linee = grezze('fis-p10-fornello').filter((q) => q.t === 'poly' && q.bordo === 'arancio' && q.chiusa === false);
  assert.ok(linee.length >= 2 * D.partenze.length);
  const interno = (p) => p.x > D.pentola[0] + 0.2 && p.x < D.pentola[2] - 0.2 && p.y < D.pentola[3] - 0.2 && p.y > D.pentola[1];
  let nelFondo = 0;
  for (const l of linee) {
    assert.ok(!l.punti.some(interno), 'nessuna linea dentro la pentola');
    if (l.punti.some((p) => p.y > D.fondo[1] && p.y < D.fondo[3] && p.x > D.fondo[0] && p.x < D.fondo[2])) nelFondo++;
    for (let i = 0; i + 1 < l.punti.length; i++) {
      const a = l.punti[i], z = l.punti[i + 1];
      if (Math.hypot(z.x - a.x, z.y - a.y) < 1.5) continue;
      const m = { x: (a.x + z.x) / 2, y: (a.y + z.y) / 2 };
      const d = fraAngoli({ x: z.x - a.x, y: z.y - a.y }, campoFili(bobina, m));
      assert.ok(d < 5, `tratto in (${m.x.toFixed(1)}; ${m.y.toFixed(1)}) storto di ${d.toFixed(1)}°`);
    }
  }
  assert.ok(nelFondo >= 2, 'le linee attraversano il fondo della pentola');
  // La punta è una corda della linea: la si confronta con il campo a metà della corda.
  for (const f of frecce('fis-p10-fornello', 'arancio')) assert.ok(fraAngoli(vettore(f), campoFili(bobina, { x: (f.da.x + f.a.x) / 2, y: (f.da.y + f.a.y) / 2 })) < 5);
  for (const l of LINGUE) assert.deepEqual(numeri('fis.p10.bobinaAlternata', l), [25, 50], l);
});

test('il generatore: la spira gira in senso antiorario (il lato rosso a 90° + θ); la curva blu è U = U max · sin θ su un giro intero; dove la curva è positiva il lato rosso ha v × B verso chi guarda, dove è zero la spira è perpendicolare al campo', () => {
  const D = DC.generatore;
  const pp = grezze('fis-p10-generatore');
  const nord = pp.find((q) => q.t === 'poly' && q.riempi === 'pienoRosso'), sud = pp.find((q) => q.t === 'poly' && q.riempi === 'pieno');
  assert.ok(centro(nord).x < centro(sud).x);
  const Bm = { x: 1, y: 0, z: 0 }; // dal nord al sud, verso destra
  for (const f of frecce('fis-p10-generatore', 'arancio')) assert.ok(f.a.x > f.da.x && vic(f.a.y, f.da.y));
  const gradiScritti = testi('fis-p10-generatore').filter((q) => /°$/.test(q.testo));
  assert.equal(gradiScritti.length, D.angoli.length);
  const curva = pp.find((q) => q.t === 'poly' && q.bordo === 'blu');
  const xs = curva.punti.map((p) => p.x);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const theta = (x) => ((x - x0) / (x1 - x0)) * 360;
  // La curva: y0 − y = A · sin θ, con θ letto dalla posizione.
  const assi = frecce('fis-p10-generatore', 'base');
  const assex = assi.find((f) => vic(f.da.y, f.a.y));
  const A = Math.max(...curva.punti.map((p) => assex.da.y - p.y));
  for (const p of curva.punti) assert.ok(vic(assex.da.y - p.y, A * Math.sin((theta(p.x) * Math.PI) / 180), 0.08), `punto (${p.x}; ${p.y})`);
  for (const g of gradiScritti) {
    const t = Number(g.testo.replace('°', ''));
    assert.ok(vic(theta(g.p.x), t, 0.01), `${g.testo} sotto il suo punto della curva`);
    const c = pp.find((q) => q.t === 'cerchio' && q.bordo === 'tenue' && vic(q.c.x, g.p.x, 0.11));
    const rosso = pp.find((q) => q.t === 'cerchio' && q.riempi === 'rosso' && Math.abs(q.c.x - c.c.x) <= c.r + 0.2);
    const r = mat({ x: rosso.c.x - c.c.x, y: rosso.c.y - c.c.y });
    const ang = ((Math.atan2(r.y, r.x) * 180) / Math.PI + 360) % 360;
    assert.ok(fraAngoli({ x: Math.cos((ang * Math.PI) / 180), y: Math.sin((ang * Math.PI) / 180) }, { x: Math.cos(((90 + t) * Math.PI) / 180), y: Math.sin(((90 + t) * Math.PI) / 180) }) < 0.5, `spira a ${t}°`);
    // Rotazione antioraria: v = ẑ × r. La forza sulle cariche del lato rosso è v × B.
    const v = perVett({ x: 0, y: 0, z: 1 }, r);
    const emf = perVett(v, Bm).z / Math.hypot(r.x, r.y);
    const U = A * Math.sin((t * Math.PI) / 180);
    assert.ok(vic(emf, Math.sin((t * Math.PI) / 180), 1e-3), `a ${t}° v × B vale sin θ`);
    const segno = (k) => (Math.abs(k) < 1e-6 ? 0 : Math.sign(k));
    assert.equal(segno(emf), segno(U));
    // Dove U = 0 la spira (segmento ocra) è verticale, perpendicolare al campo orizzontale.
    const lato = pp.find((q) => q.t === 'linea' && q.tinta === 'ocra' && vic((q.da.x + q.a.x) / 2, c.c.x, 0.11));
    if (Math.abs(U) < 1e-6) assert.ok(vic(lato.da.x, lato.a.x, 0.11));
    else assert.ok(vic(lato.da.y, lato.a.y, 0.11));
  }
});

test('il trasformatore: 12 spire rosse sul primario e 3 blu sul secondario, contate nel disegno; le scritte dicono N₁ = 12, N₂ = 3, U₁ = 24 V, U₂ = 6 V e U₁ : U₂ = N₁ : N₂; il generatore è collegato alle spire rosse, la lampadina alle blu', () => {
  const D = DC.trasformatore;
  const pp = grezze('fis-p10-trasformatore');
  const n = D.nucleo;
  const rosse = pp.filter((q) => q.t === 'linea' && q.tinta === 'rosso');
  const blu = pp.filter((q) => q.t === 'linea' && q.tinta === 'blu');
  for (const q of rosse) assert.ok(Math.min(q.da.x, q.a.x) < n.x0 && Math.max(q.da.x, q.a.x) > n.x0 + n.spessore, 'la spira avvolge la colonna sinistra');
  for (const q of blu) assert.ok(Math.min(q.da.x, q.a.x) < n.x1 - n.spessore && Math.max(q.da.x, q.a.x) > n.x1, 'la spira avvolge la colonna destra');
  const num = (re) => Number(testi('fis-p10-trasformatore').find((q) => re.test(q.testo)).testo.match(/= (\d+)/)[1]);
  const N1 = num(/^N₁/), N2 = num(/^N₂/), U1 = num(/^U₁/), U2 = num(/^U₂/);
  assert.equal(rosse.length, N1);
  assert.equal(blu.length, N2);
  assert.ok(vic(U1 / U2, N1 / N2), 'U₁ : U₂ = N₁ : N₂');
  assert.deepEqual([N1, N2, U1, U2], [12, 3, 24, 6]);
  const fili = pp.filter((q) => q.t === 'poly' && q.bordo === 'base' && q.chiusa === false);
  const tocca = (punto, lista) => lista.some((q) => vic(q.da.x, punto.x, 0.11) && vic(q.da.y, punto.y, 0.11));
  const estremi = (f) => [f.punti[0], f.punti[f.punti.length - 1]];
  const gen = pp.find((q) => q.t === 'cerchio' && vic(q.c.x, D.generatore.x) && vic(q.c.y, D.generatore.y));
  const lamp = pp.find((q) => q.t === 'cerchio' && vic(q.c.x, D.lampada.x) && vic(q.c.y, D.lampada.y));
  let alPrimario = 0, alSecondario = 0;
  for (const f of fili) {
    const [a, z] = estremi(f);
    const dalGen = [a, z].some((p) => vic(Math.hypot(p.x - gen.c.x, p.y - gen.c.y), gen.r, 0.2));
    const dallaLamp = [a, z].some((p) => vic(Math.hypot(p.x - lamp.c.x, p.y - lamp.c.y), lamp.r, 0.2));
    if (dalGen && [a, z].some((p) => tocca(p, rosse))) alPrimario++;
    if (dallaLamp && [a, z].some((p) => tocca(p, blu) || blu.some((q) => vic(q.a.x, p.x, 0.11) && vic(q.a.y, p.y, 0.11)))) alSecondario++;
  }
  assert.equal(alPrimario, 2);
  assert.equal(alSecondario, 2);
});

test('la rete: quattro livelli di tensione (Swissgrid) 1, 3, 5, 7 con colonne sempre più basse e tensioni sempre più basse; fra una colonna e l’altra un trasformatore, livelli 2, 4, 6', () => {
  const D = DC.rete;
  // I valori di Swissgrid « Netzebenen », ribattuti qui.
  assert.deepEqual(D.livelli.map((l) => [l.n, l.tensione]), [[1, '380 / 220 kV'], [3, '36–150 kV'], [5, '1–36 kV'], [7, '400 / 230 V']]);
  const pp = grezze('fis-p10-rete');
  const colonne = pp.filter((q) => q.t === 'poly' && q.riempi === 'pieno').sort((a, b) => a.punti[0].x - b.punti[0].x);
  assert.equal(colonne.length, 4);
  const alt = colonne.map((q) => Math.max(...q.punti.map((p) => p.y)) - Math.min(...q.punti.map((p) => p.y)));
  for (let i = 1; i < alt.length; i++) assert.ok(alt[i] < alt[i - 1]);
  const volt = (t) => { const m = t.match(/^(\d+)/); return Number(m[1]) * (/kV/.test(t) ? 1000 : 1); };
  const tensioni = colonne.map((q) => {
    const cx = (q.punti[0].x + q.punti[1].x) / 2, cima = Math.min(...q.punti.map((p) => p.y));
    const t = testi('fis-p10-rete').find((k) => vic(k.p.x, cx, 0.11) && k.p.y < cima && cima - k.p.y < 16);
    return volt(t.testo);
  });
  for (let i = 1; i < tensioni.length; i++) assert.ok(tensioni[i] < tensioni[i - 1]);
  const sotto = testi('fis-p10-rete').filter((k) => /^\d$/.test(k.testo)).sort((a, b) => a.p.x - b.p.x).map((k) => Number(k.testo));
  assert.deepEqual(sotto, [1, 2, 3, 4, 5, 6, 7]);
  const doppi = pp.filter((q) => q.t === 'cerchio' && q.bordo === 'viola');
  assert.equal(doppi.length, 6);
  for (let i = 0; i < 3; i++) {
    const xd = (doppi[2 * i].c.x + doppi[2 * i + 1].c.x) / 2;
    const fine = Math.max(...colonne[i].punti.map((p) => p.x)), inizio = Math.min(...colonne[i + 1].punti.map((p) => p.x));
    assert.ok(xd > fine && xd < inizio, 'il trasformatore sta fra due livelli');
  }
  for (const l of LINGUE) assert.ok(/1–7/.test(DICT[l]['fis.p10.livelliNota']) && /Swissgrid/.test(DICT[l]['fis.p10.livelliNota']), l);
});

test('lo spettro: le tacche da 1 km a 1 pm sono equidistanti (una ogni mille volte); dalla loro scala la banda visibile va da 760 nm (rosso) a 380 nm (viola), il forno a microonde sta a c : 2,45 GHz ≈ 12,2 cm, e ogni nome cade nella sua zona, in ordine', () => {
  const D = DC.spettro;
  const pp = grezze('fis-p10-spettro');
  const esponenti = { '1 km': 3, '1 m': 0, '1 mm': -3, '1 μm': -6, '1 nm': -9, '1 pm': -12 };
  const tacche = testi('fis-p10-spettro').filter((q) => q.testo in esponenti);
  assert.equal(tacche.length, 6);
  // Retta x = a + b · esponente ai minimi quadrati, dalle posizioni delle tacche disegnate.
  const punti = tacche.map((q) => {
    const seg = pp.find((k) => k.t === 'linea' && vic(k.da.x, q.p.x, 0.11) && vic(k.da.x, k.a.x) && k.da.y >= D.barra[1] - 0.1);
    assert.ok(seg, `tacca di ${q.testo}`);
    return { e: esponenti[q.testo], x: seg.da.x };
  });
  const n = punti.length, se = punti.reduce((s, p) => s + p.e, 0), sx = punti.reduce((s, p) => s + p.x, 0);
  const see = punti.reduce((s, p) => s + p.e * p.e, 0), sex = punti.reduce((s, p) => s + p.e * p.x, 0);
  const b = (n * sex - se * sx) / (n * see - se * se), a = (sx - b * se) / n;
  for (const p of punti) assert.ok(vic(a + b * p.e, p.x, 0.06), 'tacche equidistanti');
  assert.ok(b < 0, 'lunghezze d’onda più corte a destra');
  const lambda = (x) => 10 ** ((x - a) / b);
  const banda = (tinta) => pp.find((q) => q.t === 'poly' && q.riempi === tinta && !q.bordo);
  const rosso = banda('rosso'), viola = banda('viola');
  assert.ok(vic(lambda(Math.min(...rosso.punti.map((p) => p.x))), 760e-9, 760e-9 * 0.01), 'il rosso comincia a 760 nm');
  assert.ok(vic(lambda(Math.max(...viola.punti.map((p) => p.x))), 380e-9, 380e-9 * 0.01), 'il viola finisce a 380 nm');
  const forno = pp.find((q) => q.t === 'poly' && q.riempi === 'rosso' && q.punti.length === 3);
  const punta = forno.punti.slice().sort((p, q) => p.y - q.y)[0];
  const c = 299792458;
  assert.ok(vic(lambda(punta.x), c / 2.45e9, (c / 2.45e9) * 0.02), `forno: ${lambda(punta.x)}`);
  for (const l of LINGUE) {
    assert.deepEqual(numeri('fis.p10.forno', l), [12], l);
    assert.deepEqual(numeri('fis.p10.visibile', l), [380, 760], l);
  }
  // Le zone, dalla pagina « Electromagnetic spectrum »: ogni nome ha il suo filo, che cade dentro la zona giusta.
  const zone = [
    ['fis.p10.radio', 1, Infinity], ['fis.p10.microonde', 1e-3, 0.1], ['fis.p10.infrarosso', 760e-9, 1e-3], ['fis.p10.visibile', 380e-9, 760e-9],
    ['fis.p10.ultravioletto', 10e-9, 380e-9], ['fis.p10.raggiX', 10e-12, 10e-9], ['fis.p10.gamma', 0, 10e-12],
  ];
  const fili = pp.filter((q) => q.t === 'linea' && q.tinta === 'tenue');
  const xs = zone.map(([chiave, lo, hi]) => {
    const t = testi('fis-p10-spettro').find((q) => q.chiave === chiave);
    const f = fili.find((k) => vic(k.da.y, t.p.y + 7, 0.11) && Math.abs(k.da.x - t.p.x) < 14 || (t.ancora === 'fine' && vic(k.da.y, t.p.y + 7, 0.11) && k.da.x > t.p.x - 14 && k.da.x <= t.p.x));
    assert.ok(f, `filo di ${chiave}`);
    assert.ok(vic(f.a.y, D.barra[0] - 2, 0.11), `il filo di ${chiave} arriva alla barra`);
    const L = lambda(f.da.x);
    assert.ok(L > lo && L < hi, `${chiave}: ${L}`);
    return f.da.x;
  });
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] > xs[i - 1], 'dalle onde radio ai raggi gamma');
  const energia = frecce('fis-p10-spettro', 'viola')[0];
  assert.ok(energia.a.x > energia.da.x, 'l’energia cresce verso le lunghezze d’onda corte');
});

test('la mappa del ripasso: sei blocchi con le loro lezioni, ogni lezione in un solo blocco, un raggio per blocco', () => {
  const nome = 'fis-p10-mappa';
  const { blocchi, centri, largo, alto, centro } = FP.MAPPA_P10;
  const t = testi(nome);
  // Le lezioni dei blocchi coprono 1…13, ognuna una volta sola.
  assert.deepEqual(blocchi.flatMap((b) => b.numeri).sort((a, b) => a - b), Array.from({ length: 13 }, (_, i) => i + 1));
  // In ogni lingua, i numeri scritti sotto il nome del blocco sono proprio le sue lezioni.
  const espandi = (s) => {
    const r = s.match(/(\d+)–(\d+)/);
    if (r) return Array.from({ length: Number(r[2]) - Number(r[1]) + 1 }, (_, i) => Number(r[1]) + i);
    return (s.match(/\d+/g) || []).map(Number);
  };
  blocchi.forEach((b, i) => {
    const [x, y] = centri[i];
    const titolo = t.find((q) => q.chiave === b.chiave);
    assert.equal(titolo.testo, String(i + 1), `${b.chiave}: numerato ${i + 1}`);
    assert.ok(vic(titolo.p.x, x) && vic(titolo.p.y, y - 8), `${b.chiave}: nel suo riquadro`);
    const lez = t.find((q) => q.chiave === b.lezioni);
    assert.ok(vic(lez.p.x, x) && vic(lez.p.y, y + 10), `${b.lezioni}: sotto il nome`);
    for (const l of LINGUE) assert.deepEqual(espandi(DICT[l][b.lezioni]), b.numeri, `${b.lezioni} (${l})`);
    const r = grezze(nome).find((q) => q.t === 'poly' && q.riempi === b.riempi && vic(q.punti[0].x, x - largo / 2) && vic(q.punti[0].y, y - alto / 2));
    assert.ok(r, `${b.chiave}: il riquadro`);
    assert.ok(x - largo / 2 >= 2 && x + largo / 2 <= 398, `${b.chiave}: dentro la figura`);
    // Il nome del blocco ci sta nel riquadro in ogni lingua, con almeno 6 punti d'aria per parte.
    for (const l of LINGUE) assert.ok(DICT[l][b.chiave].length * 12 * 0.55 <= largo - 12, `${b.chiave} (${l}): troppo lungo`);
  });
  // Sei raggi: ognuno parte dal bordo dell'ellisse e arriva al bordo di un riquadro diverso.
  const raggi = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'tenue');
  assert.equal(raggi.length, 6);
  const sullEllisse = (p) => Math.abs(((p.x - centro.x) / centro.rx) ** 2 + ((p.y - centro.y) / centro.ry) ** 2 - 1) <= 0.03;
  const sulRiquadro = (p, [x, y]) => {
    const dx = Math.abs(p.x - x) - largo / 2, dy = Math.abs(p.y - y) - alto / 2;
    return (Math.abs(dx) <= 0.06 && dy <= 0.06) || (Math.abs(dy) <= 0.06 && dx <= 0.06);
  };
  const toccati = raggi.map((q) => {
    assert.ok(sullEllisse(q.da), 'il raggio parte dall’ellisse');
    const i = centri.findIndex((c) => sulRiquadro(q.a, c));
    assert.ok(i >= 0, 'il raggio arriva a un riquadro');
    return i;
  });
  assert.deepEqual(toccati.sort(), [0, 1, 2, 3, 4, 5]);
  assert.ok(t.some((q) => q.chiave === 'fis.p10.mappaCentro' && vic(q.p.x, centro.x) && vic(q.p.y, centro.y)));
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p10.mappaCentro'], l), [10], l);
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

test('le parole: tutte le chiavi fis.p10.* nelle quattro lingue, con la virgola o il punto giusti, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p10.'));
  assert.equal(chiavi.length, 114);
  for (const k of chiavi) for (const l of LINGUE) {
    assert.ok(DICT[l][k], `${k} (${l})`);
    A.numeriIn(DICT[l][k], l);
  }
  for (const nome of NOMI) {
    const did = F.figura(nome).didascaliaChiave;
    if (did) for (const l of LINGUE) assert.ok(DICT[l][did], `${nome}: ${did} (${l})`);
    for (const q of grezze(nome)) if (q.chiave) for (const l of LINGUE) assert.ok(DICT[l][q.chiave], `${nome}: ${q.chiave} (${l})`);
  }
});

test('nessuna scritta si sovrappone a un’altra, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSovrapposte(NOMI, prims, scritta), []);
});

test('nessuna scritta tocca una linea, un arco o un cerchio, in nessuna lingua', () => {
  assert.deepEqual(A.scritteSuiContorni(NOMI, prims, scritta), []);
});

test('nessuna scritta sta su un colore pieno', () => {
  assert.deepEqual(A.scritteSuPieni(NOMI, prims, scritta), []);
});

test('nessuna scritta esce dalla figura, in nessuna lingua', () => {
  const guai = [];
  for (const nome of NOMI) {
    const { w, h } = F.figura(nome);
    for (const q of testi(nome)) for (const l of LINGUE) {
      const r = A.riquadro(q, scritta(q, l), 0.45);
      if (r.x0 < 0 || r.x1 > w || r.y0 < 0 || r.y1 > h) guai.push(`${nome} (${l}): « ${scritta(q, l)} »`);
    }
  }
  assert.deepEqual(guai, []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), ['fis-p10-aurora', 'fis-p10-bobina', 'fis-p10-declinazione', 'fis-p10-domini', 'fis-p10-due-magneti', 'fis-p10-filo', 'fis-p10-fornello', 'fis-p10-generatore', 'fis-p10-induzione', 'fis-p10-lenz', 'fis-p10-linee', 'fis-p10-lorentz', 'fis-p10-mappa', 'fis-p10-materiali', 'fis-p10-motore', 'fis-p10-oersted', 'fis-p10-poli', 'fis-p10-rele', 'fis-p10-rete', 'fis-p10-spettro', 'fis-p10-spezzato', 'fis-p10-terra', 'fis-p10-trasformatore']);
});
