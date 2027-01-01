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

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

test('le parole: tutte le chiavi fis.p10.* nelle quattro lingue, con la virgola o il punto giusti, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p10.'));
  assert.equal(chiavi.length, 41);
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
  assert.deepEqual(NOMI.slice().sort(), ['fis-p10-declinazione', 'fis-p10-domini', 'fis-p10-due-magneti', 'fis-p10-linee', 'fis-p10-materiali', 'fis-p10-poli', 'fis-p10-spezzato', 'fis-p10-terra']);
});
