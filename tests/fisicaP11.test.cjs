// Le figure del corso completo di fisica, parte 11 « Fisica moderna » (fis-p11-*, es-fis-p11-*).
// Primo: ogni figura riletta dal disegno, con la fisica ricalcolata qui (costanti riscritte a mano dal NIST). Secondo: le parole nelle
// quattro lingue. Terzo: le scritte, che non devono toccarsi né toccare i contorni, in nessuna lingua.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('./aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
require(path.join(dir, 'geometry', 'figureSvg.js'));
const FP = require(path.join(dir, 'geometry', 'figureFisicaP11.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const NOMI = F.nomiFigure().filter((n) => /^(es-)?fis-p11-/.test(n));
const grezze = (nome) => F.figura(nome).prims;
const prims = (nome) => F.espandi(grezze(nome));
const scritta = A.scrittaDi(DICT);
const testi = (nome) => grezze(nome).filter((q) => q.t === 'testo');
const vic = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const gradi = (v) => (Math.atan2(v.y, v.x) * 180) / Math.PI;
const fraAngoli = (a, b) => { const d = Math.abs(gradi(a) - gradi(b)) % 360; return d > 180 ? 360 - d : d; };

// Le costanti, riscritte qui dal NIST (CODATA 2022), senza leggerle dal file delle figure.
const h = 6.62607015e-34, c = 299792458, e = 1.602176634e-19, kB = 1.380649e-23, RY = 13.605693122990, WIEN = 2.897771955e-3;
const eFotone = (nm) => (h * c) / (nm * 1e-9) / e;
const f14 = (nm) => c / (nm * 1e-9) / 1e14;
const B = (nm, T) => { const l = nm * 1e-9; return 1 / (l ** 5 * (Math.exp((h * c) / (l * kB * T)) - 1)); };
const RJ = (nm, T) => { const l = nm * 1e-9; return (kB * T) / (h * c * l ** 4); };

// Una retta per minimi quadrati: y = a + b · x.
function retta(xs, ys) {
  const n = xs.length, mx = xs.reduce((s, x) => s + x, 0) / n, my = ys.reduce((s, y) => s + y, 0) / n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) ** 2; }
  const b = num / den;
  return { a: my - b * mx, b };
}
// La scala di un asse dalle sue scritte numeriche (i numeri delle tacche).
function scalaDaScritte(nome, numeri, sulX, yFissa) {
  const tt = testi(nome).filter((q) => numeri.includes(Number(q.testo)) && !q.chiave && (yFissa === undefined || vic(sulX ? q.p.y : q.p.x, yFissa, 0.6)));
  assert.equal(tt.length, numeri.length, `${nome}: scritte dell'asse ${numeri.join(', ')}`);
  return retta(tt.map((q) => Number(q.testo)), tt.map((q) => (sulX ? q.p.x : q.p.y)));
}

// ---------------------------------------------------------------------------
// Primo: le figure rilette
// ---------------------------------------------------------------------------

test('la cronologia: gli otto anni delle fonti in ordine, ogni punto sull’asse alla sua altezza (9 unità per anno), una linea dal punto alla sua etichetta, etichette in ordine e mai incrociate', () => {
  const nome = 'fis-p11-cronologia';
  const anni = [1887, 1895, 1896, 1897, 1900, 1905, 1911, 1913];
  // Le tacche ogni 5 anni danno la scala verticale.
  const tacche = testi(nome).filter((q) => /^1[89]\d\d$/.test(q.testo) && q.p.x < 50);
  assert.deepEqual(tacche.map((q) => Number(q.testo)), [1885, 1890, 1895, 1900, 1905, 1910, 1915]);
  const s = retta(tacche.map((q) => Number(q.testo)), tacche.map((q) => q.p.y));
  assert.ok(vic(s.b, 9, 1e-9), 'nove unità per anno');
  const punti = grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi === 'rosso').sort((a, b) => a.c.y - b.c.y);
  assert.deepEqual(punti.map((q) => Math.round((q.c.y - s.a) / s.b)), anni);
  const xAsse = punti[0].c.x;
  const linee = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'tenue').sort((a, b) => a.da.y - b.da.y);
  assert.equal(linee.length, 8);
  const anniScritti = testi(nome).filter((q) => q.tinta === 'rosso').sort((a, b) => a.p.y - b.p.y);
  assert.deepEqual(anniScritti.map((q) => Number(q.testo)), anni);
  linee.forEach((l, i) => {
    assert.ok(vic(l.da.y, punti[i].c.y, 0.06) && l.da.x > xAsse, `linea ${i}: parte dal punto del ${anni[i]}`);
    // Arriva poco a sinistra dell'etichetta dello stesso anno, alla sua altezza (a metà fra le due righe).
    assert.ok(vic(l.a.y, anniScritti[i].p.y + 8, 0.06) && l.a.x < anniScritti[i].p.x, `linea ${i}: arriva all'etichetta del ${anni[i]}`);
    if (i > 0) assert.ok(l.a.y > linee[i - 1].a.y && l.da.y > linee[i - 1].da.y, 'le linee non si incrociano');
  });
  // Ogni anno ha il suo nome (Röntgen, Becquerel… o una chiave) e la sua descrizione: la chiave dell'anno giusto.
  anniScritti.forEach((q) => {
    const riga = testi(nome).filter((t) => vic(t.p.y, q.p.y + 16, 0.06));
    assert.equal(riga.length, 1);
    assert.equal(riga[0].chiave, `fis.p11.ev${q.testo}`);
  });
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.cronologiaTitolo'], l), [1885, 1915], l);
});

test('i modelli dell’atomo: nel panettone di Thomson elettroni e cariche positive stanno tutti dentro la sfera piena; nell’atomo di Rutherford un nucleo positivo piccolo al centro e gli elettroni lontani, dentro il contorno tratteggiato', () => {
  const nome = 'fis-p11-modelli';
  const cc = grezze(nome).filter((q) => q.t === 'cerchio');
  const sfera = cc.find((q) => q.riempi === 'pienoRosso' && q.r > 40);
  const contorno = cc.find((q) => q.tratteggio && q.riempi === undefined);
  assert.ok(sfera && contorno && vic(sfera.r, contorno.r) && contorno.c.x > sfera.c.x, 'due atomi uguali, Thomson a sinistra');
  const R = sfera.r;
  const elettroni = cc.filter((q) => q.riempi === 'pieno' && q.bordo === 'blu');
  const dentro = (q, s) => Math.hypot(q.c.x - s.c.x, q.c.y - s.c.y) + q.r <= s.r;
  const diThomson = elettroni.filter((q) => q.c.x < 200), diRutherford = elettroni.filter((q) => q.c.x > 200);
  assert.ok(diThomson.length >= 5 && diThomson.every((q) => dentro(q, sfera)), 'elettroni dentro il panettone');
  // Le cariche positive di Thomson: croci rosse (due tratti) dentro la sfera.
  const rossi = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'rosso');
  const orizz = rossi.filter((q) => vic(q.da.y, q.a.y));
  const croci = orizz.filter((o) => rossi.some((v) => vic(v.da.x, v.a.x) && vic(v.da.x, (o.da.x + o.a.x) / 2) && vic((v.da.y + v.a.y) / 2, o.da.y)));
  const croceIn = (o, s) => Math.hypot((o.da.x + o.a.x) / 2 - s.c.x, o.da.y - s.c.y) < s.r;
  assert.ok(croci.filter((o) => croceIn(o, sfera)).length >= 6, 'cariche positive sparse nel panettone');
  const nucleo = cc.find((q) => q.riempi === 'pienoRosso' && q.r < 12);
  assert.ok(nucleo && vic(nucleo.c.x, contorno.c.x) && vic(nucleo.c.y, contorno.c.y), 'il nucleo al centro');
  assert.ok(nucleo.r <= 0.15 * R, 'il nucleo è piccolo');
  assert.ok(croci.some((o) => croceIn(o, nucleo)), 'il nucleo è positivo');
  assert.ok(diRutherford.length >= 4, 'elettroni intorno al nucleo');
  for (const q of diRutherford) {
    const d = Math.hypot(q.c.x - nucleo.c.x, q.c.y - nucleo.c.y);
    assert.ok(d >= 0.6 * R && dentro(q, contorno), 'elettroni lontani dal nucleo ma dentro l’atomo');
  }
});

test('la lamina d’oro: ogni traccia arriva orizzontale, si allontana dal nucleo e devia di 2 · arctan(d : 2b) (calcolato qui), senza mai entrare nel nucleo; la più vicina torna indietro, le più lontane passano quasi dritte', () => {
  const nome = 'fis-p11-lamina';
  const { nucleo, rNucleo, d } = FP.DATI_P11A.lamina;
  const tracce = grezze(nome).filter((q) => q.t === 'poly' && q.bordo === 'verde' && q.chiusa === false);
  assert.equal(tracce.length, FP.DATI_P11A.lamina.b.length);
  const dev = [];
  for (const t of tracce) {
    const pp = t.punti;
    const b = pp[0].y - nucleo.y;
    const entra = { x: pp[1].x - pp[0].x, y: pp[1].y - pp[0].y };
    assert.ok(vic(entra.y, 0, 0.11), 'arriva orizzontale');
    const esce = { x: pp[pp.length - 1].x - pp[pp.length - 2].x, y: pp[pp.length - 1].y - pp[pp.length - 2].y };
    const theta = fraAngoli(entra, esce);
    // Lontanissimo la deviazione sarebbe 2 · arctan(d : 2b); la traccia esce prima dal disegno, quindi ha deviato un po' meno.
    const atteso = (2 * Math.atan(d / (2 * Math.abs(b))) * 180) / Math.PI;
    assert.ok(theta <= atteso + 0.5 && theta >= atteso - 4, `b = ${b}: deviazione ${theta.toFixed(1)}°, all'infinito ${atteso.toFixed(1)}°`);
    // Nel punto dove esce, energia e momento angolare (che si conservano) danno la direzione esatta della velocità:
    // v radiale = √(1 − d : r − b² : r²), v tangenziale = L : r con L = −b (partenza con velocità 1 verso destra).
    const z = pp[pp.length - 1], rr = Math.hypot(z.x - nucleo.x, z.y - nucleo.y);
    const u = { x: (z.x - nucleo.x) / rr, y: (z.y - nucleo.y) / rr };
    const vr = Math.sqrt(Math.max(0, 1 - d / rr - (b * b) / (rr * rr))), vt = -b / rr;
    const v = { x: vr * u.x - vt * u.y, y: vr * u.y + vt * u.x };
    assert.ok(fraAngoli(v, esce) < 1.5, `b = ${b}: direzione in uscita storta di ${fraAngoli(v, esce).toFixed(2)}°`);
    if (theta < 170) assert.equal(Math.sign(esce.y), Math.sign(b), `b = ${b}: si allontana dal nucleo`);
    const minimo = Math.min(...pp.map((p) => Math.hypot(p.x - nucleo.x, p.y - nucleo.y)));
    assert.ok(minimo > rNucleo + 2, `b = ${b}: non entra nel nucleo`);
    dev.push({ b: Math.abs(b), theta });
  }
  dev.sort((x, y) => x.b - y.b);
  assert.ok(dev[0].theta > 90, 'la più vicina torna indietro');
  assert.ok(dev.slice(-2).every((x) => x.theta < 15), 'le più lontane quasi dritte');
  for (let i = 1; i < dev.length; i++) assert.ok(dev[i].theta < dev[i - 1].theta, 'più lontano, meno deviazione');
  // Ogni traccia finisce con una freccia nel suo verso.
  const frecce = grezze(nome).filter((q) => q.t === 'freccia' && q.tinta === 'verde');
  assert.equal(frecce.length, tracce.length);
  for (const t of tracce) {
    const z = t.punti[t.punti.length - 1], a = t.punti[t.punti.length - 2];
    const f = frecce.find((q) => vic(q.a.x, z.x, 0.06) && vic(q.a.y, z.y, 0.06));
    assert.ok(f && fraAngoli({ x: f.a.x - f.da.x, y: f.a.y - f.da.y }, { x: z.x - a.x, y: z.y - a.y }) < 1, 'freccia in fondo alla traccia');
  }
});

test('il corpo nero: dalla scala delle tacche, ogni punto delle tre curve è la legge di Planck ricalcolata qui (entro 0,6 unità); i picchi cadono a b : T (Wien); la curva classica tratteggiata sta sempre sopra e per λ grandi coincide con quella di Planck', () => {
  const nome = 'fis-p11-corponero';
  const sx = scalaDaScritte(nome, [0, 500, 1000, 1500, 2000], true);
  const y0 = testi(nome).find((q) => q.testo === '0').p.y - 15;
  const curve = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa === false && !q.tratteggio && ['blu', 'verde', 'rosso'].includes(q.bordo));
  assert.deepEqual(curve.map((q) => q.bordo), ['blu', 'verde', 'rosso']);
  const T = [6000, 5000, 4000];
  // La cima della curva a 6000 K (il suo picco vero, calcolato qui) dà la scala verticale.
  const top = B((WIEN / 6000) * 1e9, 6000);
  const lam = (x) => (x - sx.a) / sx.b;
  // La scala verticale: il punto più alto della curva a 6000 K vicino al picco.
  let scalaY = null;
  curve.forEach((cv, i) => {
    const pp = cv.punti.slice(1);
    if (i === 0) {
      // Dai punti della curva a 6000 K ricavo quante unità vale « 1 » (minimi quadrati su y0 − y = k · B / top).
      const xs = pp.map((p) => B(lam(p.x), 6000) / top), ys = pp.map((p) => y0 - p.y);
      scalaY = xs.reduce((s, x, j) => s + x * ys[j], 0) / xs.reduce((s, x) => s + x * x, 0);
    }
    let maxErr = 0;
    for (const p of pp) maxErr = Math.max(maxErr, Math.abs(y0 - (B(lam(p.x), T[i]) / top) * scalaY - p.y));
    assert.ok(maxErr < 0.6, `${T[i]} K: scarto ${maxErr.toFixed(2)}`);
    const alto = pp.reduce((m, p) => (p.y < m.y ? p : m));
    assert.ok(Math.abs(lam(alto.x) - (WIEN / T[i]) * 1e9) <= 20, `${T[i]} K: picco a ${lam(alto.x).toFixed(0)} nm`);
  });
  assert.ok(scalaY > 140, 'la curva a 6000 K è alta abbastanza');
  const classica = grezze(nome).find((q) => q.t === 'poly' && q.tratteggio);
  for (const p of classica.punti.slice(0, -1)) {
    const v = y0 - (RJ(lam(p.x), 6000) / top) * scalaY;
    assert.ok(Math.abs(v - p.y) < 0.6, `classica a ${lam(p.x).toFixed(0)} nm`);
    assert.ok(RJ(lam(p.x), 6000) > B(lam(p.x), 6000), 'la classica sta sopra');
  }
  // Il rapporto classica : Planck scende verso 1 andando verso le onde lunghe (a 2000 nm è già sotto 2).
  const rap = (l) => RJ(l, 6000) / B(l, 6000);
  assert.ok(rap(500) > rap(1000) && rap(1000) > rap(2000) && rap(2000) < 2, 'verso le onde lunghe le due curve si avvicinano');
  // La banda del visibile va da 380 a 760 nm.
  const banda = grezze(nome).find((q) => q.t === 'poly' && q.riempi === 'pienoOcra');
  const xsB = banda.punti.map((p) => p.x);
  assert.ok(vic(lam(Math.min(...xsB)), 380, 0.5) && vic(lam(Math.max(...xsB)), 760, 0.5), 'visibile 380–760 nm');
});

test('l’effetto fotoelettrico: le onde dei fotoni hanno la lunghezza d’onda in scala (λ : 25); escono elettroni solo dove h · c : λ supera W = 2,29 eV, con la freccia lunga Kmax · 42; nel grafico la retta rossa ha pendenza h ed è zero fino a f₀ = W : h', () => {
  const nome = 'fis-p11-fotoelettrico';
  const W = 2.29;
  const onde = grezze(nome).filter((q) => q.t === 'path');
  const attese = [{ l: 700, t: 'rosso' }, { l: 500, t: 'verde' }, { l: 400, t: 'viola' }];
  assert.deepEqual(onde.map((q) => q.bordo), attese.map((a) => a.t));
  onde.forEach((o, i) => {
    const xs = [...o.d.matchAll(/Q[-\d.]+ [-\d.]+ ([-\d.]+) [-\d.]+/g)].map((m) => Number(m[1]));
    const x0 = Number(o.d.match(/^M([-\d.]+)/)[1]);
    const mezze = xs.map((x, j) => x - (j === 0 ? x0 : xs[j - 1]));
    for (const m of mezze) assert.ok(Math.abs(2 * m - attese[i].l / 25) < 0.25, `${attese[i].l} nm: mezza onda ${m}`);
  });
  const elettroni = grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi === 'pieno' && q.bordo === 'blu');
  const frecceBlu = grezze(nome).filter((q) => q.t === 'freccia' && q.tinta === 'blu');
  const yOnda = (o) => Number(o.d.match(/^M[-\d.]+ ([-\d.]+)/)[1]);
  onde.forEach((o, i) => {
    const K = eFotone(attese[i].l) - W;
    const vicini = elettroni.filter((q) => Math.abs(q.c.y - yOnda(o)) < 20);
    if (K <= 0) { assert.equal(vicini.length, 0, `${attese[i].l} nm: nessun elettrone`); return; }
    assert.equal(vicini.length, 1, `${attese[i].l} nm: un elettrone`);
    const f = frecceBlu.find((q) => Math.abs(q.da.y - vicini[0].c.y) < 6);
    const l = Math.hypot(f.a.x - f.da.x, f.a.y - f.da.y);
    assert.ok(Math.abs(l - K * 42) < 0.3, `${attese[i].l} nm: freccia ${l.toFixed(1)}, attesa ${(K * 42).toFixed(1)}`);
    assert.ok(f.a.x < f.da.x && f.a.y < f.da.y, 'l’elettrone esce dalla faccia illuminata, verso l’alto');
  });
  // Il grafico: scale dalle tacche.
  const zeroF = testi(nome).find((q) => q.testo === '0');
  const sf = scalaDaScritte(nome, [0, 2, 4, 6, 8, 10], true, zeroF.p.y);
  const yAsse = zeroF.p.y - 14;
  const unoK = testi(nome).find((q) => q.testo === '1');
  const sk = scalaDaScritte(nome, [1, 2], false, unoK.p.x);
  const fDi = (x) => (x - sf.a) / sf.b, kDi = (y) => (y - sk.a) / sk.b;
  assert.ok(vic(kDi(yAsse), 0, 0.02), 'lo zero dell’energia sull’asse');
  const r = grezze(nome).find((q) => q.t === 'linea' && q.tinta === 'rosso');
  const pend = (kDi(r.a.y) - kDi(r.da.y)) / (fDi(r.a.x) - fDi(r.da.x));
  assert.ok(Math.abs(pend / ((h / e) * 1e14) - 1) < 0.005, `pendenza ${pend.toFixed(4)} eV per 10¹⁴ Hz`);
  assert.ok(vic(kDi(r.da.y), 0, 0.02) && Math.abs(fDi(r.da.x) - W / ((h / e) * 1e14)) < 0.03, 'la retta parte da f₀ = W : h');
  const f0 = testi(nome).find((q) => q.testo === 'f₀');
  assert.ok(Math.abs(fDi(f0.p.x) - W / ((h / e) * 1e14)) < 0.03, 'la scritta f₀ sotto la soglia');
  const pallini = grezze(nome).filter((q) => q.t === 'cerchio' && q.r === 4);
  assert.equal(pallini.length, 3);
  for (const a of attese) {
    const p = pallini.find((q) => q.riempi === a.t);
    assert.ok(Math.abs(fDi(p.c.x) - f14(a.l)) < 0.03 && Math.abs(kDi(p.c.y) - Math.max(0, eFotone(a.l) - W)) < 0.02, `${a.l} nm nel grafico`);
  }
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.potassio'], l), [2.29], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.k019'], l), [0.19], l);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.k081'], l), [0.81], l);
    const [l7, e7] = A.numeriIn(DICT[l]['fis.p11.fotRosso'], l), [l5, e5] = A.numeriIn(DICT[l]['fis.p11.fotVerde'], l), [l4, e4] = A.numeriIn(DICT[l]['fis.p11.fotViola'], l);
    assert.deepEqual([l7, l5, l4], [700, 500, 400], l);
    assert.deepEqual([e7, e5, e4], [700, 500, 400].map((x) => Math.round(eFotone(x) * 100) / 100), l);
  }
  assert.ok(vic(Math.round((eFotone(500) - W) * 100) / 100, 0.19) && vic(Math.round((eFotone(400) - W) * 100) / 100, 0.81));
});

test('l’atomo di Bohr: i livelli stanno a −13,6 eV : n² in scala; le quattro frecce scendono da n = 3, 4, 5, 6 a n = 2; le righe dello spettro, dello stesso colore, cadono a h · c : ΔE (entro 1 nm) e sono in scala fra loro', () => {
  const nome = 'fis-p11-bohr';
  const livelli = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'base' && vic(q.da.y, q.a.y) && q.a.x - q.da.x > 100).sort((a, b) => b.da.y - a.da.y);
  const zero = grezze(nome).find((q) => q.t === 'linea' && q.tratteggio);
  assert.equal(livelli.length, 6);
  const k = (livelli[0].da.y - zero.da.y) / RY; // unità per eV
  livelli.forEach((l, i) => {
    const n = i + 1;
    assert.ok(Math.abs(zero.da.y + (RY / (n * n)) * k - l.da.y) < 0.11, `livello n = ${n}`);
  });
  const frecce = grezze(nome).filter((q) => q.t === 'freccia');
  assert.equal(frecce.length, 4);
  const tinte = [];
  frecce.sort((a, b) => a.da.x - b.da.x).forEach((f, i) => {
    const n = i + 3;
    assert.ok(vic(f.da.x, f.a.x) && vic(f.da.y, livelli[n - 1].da.y, 0.11) && vic(f.a.y, livelli[1].da.y, 0.11), `freccia ${n} → 2`);
    tinte.push(f.tinta);
  });
  // Lo spettro: le righe verticali spesse dentro la striscia scura, con il loro numero sopra o sotto.
  const righe = grezze(nome).filter((q) => q.t === 'linea' && q.spessore === 3).sort((a, b) => b.da.x - a.da.x);
  assert.deepEqual(righe.map((q) => q.tinta), tinte, 'stessi colori di frecce e righe');
  // I colori delle fonti (Wikipedia, « Balmer series »): 656 rossa, 486 azzurra, 434 blu, 410 viola.
  assert.deepEqual(tinte, ['rosso', 'celeste', 'blu', 'viola'], 'colori delle quattro righe di Balmer');
  const numeri = righe.map((q) => testi(nome).find((t) => vic(t.p.x, q.da.x, 0.06) && /^\d+$/.test(t.testo)));
  const lBohr = [3, 4, 5, 6].map((n) => (h * c) / (RY * (0.25 - 1 / (n * n)) * e) * 1e9);
  numeri.forEach((t, i) => assert.ok(Math.abs(Number(t.testo) - lBohr[i]) <= 1, `${t.testo} nm contro ${lBohr[i].toFixed(1)}`));
  const s = retta(lBohr, righe.map((q) => q.da.x));
  righe.forEach((q, i) => assert.ok(Math.abs(s.a + s.b * lBohr[i] - q.da.x) < 0.6, 'righe in scala'));
  for (const [kk, v] of [['fis.p11.e1', -13.6], ['fis.p11.e2', -3.4], ['fis.p11.e3', -1.51]]) {
    const n = { 'fis.p11.e1': 1, 'fis.p11.e2': 2, 'fis.p11.e3': 3 }[kk];
    assert.ok(Math.abs(-RY / (n * n) - v) < 0.01);
    // numeriIn legge il meno tipografico (−) come segno.
    for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][kk], l), [v], `${kk} (${l})`);
  }
});

// ---------------------------------------------------------------------------
// Secondo e terzo: parole e scritte
// ---------------------------------------------------------------------------

// I percorsi: punti di arrivo di ogni comando (solo assoluti: M, L, Q, A, H, V).
function punti(d) {
  const out = [];
  const re = /([MLQAHVh])([^MLQAHVh]*)/g;
  let m, cur = { x: 0, y: 0 };
  while ((m = re.exec(d))) {
    const n = m[2].trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (m[1] === 'M' || m[1] === 'L') cur = { x: n[0], y: n[1] };
    else if (m[1] === 'Q') cur = { x: n[2], y: n[3] };
    else if (m[1] === 'A') cur = { x: n[5], y: n[6], r: n[0] };
    else if (m[1] === 'H') cur = { x: n[0], y: cur.y };
    else if (m[1] === 'V') cur = { x: cur.x, y: n[0] };
    else if (m[1] === 'h') cur = { x: cur.x + n[0], y: cur.y };
    out.push({ cmd: m[1], ...cur });
  }
  return out;
}
const lunghezza = (f) => Math.hypot(f.a.x - f.da.x, f.a.y - f.da.y);
const gammaQui = (b) => 1 / Math.sqrt(1 - b * b);

test('la doppia fenditura: gli archi hanno centro nella sorgente o nelle due fenditure e raggi multipli di λ; la curva è cos²(π · Δ : λ) con Δ calcolata qui dai percorsi veri; i puntini sono quanti dice il numero e stanno soprattutto nelle frange chiare', () => {
  const nome = 'fis-p11-fenditure';
  const spessi = grezze(nome).filter((q) => q.t === 'linea' && q.spessore === 3 && vic(q.da.x, q.a.x));
  const xs = [...new Set(spessi.map((q) => q.da.x))].sort((a, b) => a - b);
  assert.equal(xs.length, 2, 'una barriera e uno schermo');
  const [xBar, xSch] = xs;
  const pezzi = spessi.filter((q) => q.da.x === xBar).sort((a, b) => a.da.y - b.da.y);
  assert.equal(pezzi.length, 3, 'la barriera ha due aperture');
  const fend = [(pezzi[0].a.y + pezzi[1].da.y) / 2, (pezzi[1].a.y + pezzi[2].da.y) / 2];
  const sorg = grezze(nome).find((q) => q.t === 'cerchio' && q.riempi === 'giallo').c;
  // Gli archi: il centro si ricava dai due estremi (simmetrici rispetto all'orizzontale del centro).
  const d = grezze(nome).find((q) => q.t === 'path' && q.bordo === 'celeste').d;
  const archi = [];
  for (const m of d.matchAll(/M([\d.]+) ([\d.]+) A([\d.]+) [\d.]+ 0 0 1 ([\d.]+) ([\d.]+)/g)) {
    const [x1, y1, r, x2, y2] = m.slice(1).map(Number);
    archi.push({ r, c: { x: x1 - Math.sqrt(Math.max(0, r * r - ((y2 - y1) / 2) ** 2)), y: (y1 + y2) / 2 } });
  }
  const lambda = Math.min(...archi.map((a) => a.r));
  const centri = [sorg, { x: xBar, y: fend[0] }, { x: xBar, y: fend[1] }];
  for (const a of archi) {
    assert.ok(vic(a.r / lambda, Math.round(a.r / lambda), 1e-6), `raggio ${a.r} non multiplo di λ`);
    assert.ok(centri.some((c) => Math.hypot(c.x - a.c.x, c.y - a.c.y) < 0.6), `arco di raggio ${a.r} senza centro giusto`);
  }
  for (const c of centri) assert.ok(archi.filter((a) => Math.hypot(c.x - a.c.x, c.y - a.c.y) < 0.6).length >= 8, 'archi da ogni centro');
  const I = (y) => {
    const L = xSch - xBar;
    const delta = Math.hypot(L, y - fend[0]) - Math.hypot(L, y - fend[1]);
    return Math.cos((Math.PI * delta) / lambda) ** 2;
  };
  const curva = grezze(nome).find((q) => q.t === 'poly' && q.bordo === 'rosso').punti;
  const s = retta(curva.map((p) => I(p.y)), curva.map((p) => p.x));
  assert.ok(s.b > 40, 'la curva ha una larghezza visibile');
  for (const p of curva) assert.ok(Math.abs(s.a + s.b * I(p.y) - p.x) < 0.11, `curva a y = ${p.y}`);
  const massimi = curva.filter((p, i) => i > 0 && i < curva.length - 1 && p.x > curva[i - 1].x && p.x >= curva[i + 1].x && I(p.y) > 0.9);
  assert.ok(massimi.length >= 5, `${massimi.length} frange chiare`);
  // Gli schermi visti di fronte.
  const strisce = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa && !q.riempi && q.bordo === 'base').sort((a, b) => a.punti[0].x - b.punti[0].x);
  const puntini = grezze(nome).filter((q) => q.t === 'path' && q.bordo === 'blu');
  assert.equal(strisce.length, 3);
  assert.equal(puntini.length, 3);
  // La lezione cita questi tre numeri.
  assert.deepEqual(testi(nome).filter((t) => /^\d+$/.test(t.testo)).map((t) => Number(t.testo)).sort((x, y) => x - y), [25, 100, 400]);
  strisce.forEach((st, i) => {
    const x0 = st.punti[0].x, x1 = st.punti[1].x, y0 = st.punti[0].y, y1 = st.punti[2].y;
    const pp = punti(puntini[i].d).filter((p) => p.cmd === 'M');
    assert.equal(punti(puntini[i].d).filter((p) => p.cmd === 'H').length, pp.length, 'ogni puntino è un tratto');
    const numero = testi(nome).find((t) => vic(t.p.x, (x0 + x1) / 2, 0.6) && /^\d+$/.test(t.testo));
    assert.equal(pp.length, Number(numero.testo), `striscia ${i + 1}: quanti puntini`);
    for (const p of pp) assert.ok(p.x >= x0 && p.x + 2 <= x1 && p.y >= y0 && p.y <= y1, 'puntino dentro la striscia');
    const chiari = pp.filter((p) => I(p.y) > 0.5).length / pp.length;
    if (pp.length >= 100) assert.ok(chiari > 0.7, `striscia ${i + 1}: solo ${chiari.toFixed(2)} nelle frange chiare`);
    if (pp.length >= 100) assert.ok(Math.max(...pp.map((p) => p.y)) - Math.min(...pp.map((p) => p.y)) > 0.8 * (y1 - y0), 'puntini su tutto lo schermo');
  });
});

test('lampadina, LED e laser: ogni onda ha λ : 20 del suo colore; la lampadina ha tre colori diversi, il LED uno solo con partenze sfasate, il laser uno solo con tutte le onde in fase', () => {
  const nome = 'fis-p11-luci';
  const onde = grezze(nome).filter((q) => q.t === 'path' && /Q/.test(q.d)).map((q) => {
    const pp = punti(q.d);
    return { tinta: q.bordo, x0: pp[0].x, y: pp[0].y, lambda: 2 * (pp[1].x - pp[0].x), pp };
  });
  assert.equal(onde.length, 9);
  for (const o of onde) for (let i = 1; i < o.pp.length; i++) assert.ok(vic(o.pp[i].x - o.pp[i - 1].x, o.lambda / 2, 0.11), 'mezze onde uguali');
  const righe = ['fis.p11.lampadina', 'fis.p11.led', 'fis.p11.laser'].map((k) => testi(nome).find((t) => t.chiave === k));
  assert.ok(righe[0].p.y < righe[1].p.y && righe[1].p.y < righe[2].p.y);
  const gruppo = (i) => onde.filter((o) => o.y > righe[i].p.y && (i === 2 || o.y < righe[i + 1].p.y)).sort((a, b) => a.y - b.y);
  const [lamp, led, laser] = [0, 1, 2].map(gruppo);
  const nm = { rosso: [620, 750], verde: [495, 570], blu: [450, 495] };
  for (const o of onde) {
    const l = o.lambda * 20;
    assert.ok(l >= nm[o.tinta][0] - 1 && l <= nm[o.tinta][1], `${o.tinta} con λ = ${l} nm`);
  }
  assert.equal(new Set(lamp.map((o) => o.tinta)).size, 3, 'lampadina: tre colori');
  assert.equal(new Set(lamp.map((o) => o.lambda)).size, 3, 'lampadina: tre lunghezze d’onda');
  for (const g of [led, laser]) assert.equal(new Set(g.map((o) => `${o.tinta} ${o.lambda}`)).size, 1, 'un solo colore');
  const fase = (o) => ((o.x0 % o.lambda) + o.lambda) % o.lambda;
  assert.equal(new Set(led.map(fase)).size, 3, 'LED: fasi diverse');
  assert.equal(new Set(laser.map(fase)).size, 1, 'laser: tutte in fase');
});

test('le velocità: le frecce sono in scala (la stessa per treno, palla e terra) e quella a terra è la somma 30 + 10 = 40; la luce ha una sola freccia, lunga uguale per il treno e per chi sta a terra', () => {
  const nome = 'fis-p11-velocita';
  const frecce = (t) => grezze(nome).filter((q) => q.t === 'freccia' && q.tinta === t);
  const numero = (k) => { const n = A.numeriIn(DICT.it[k], 'it'); assert.equal(n.length, 1); return n[0]; };
  const [v, u, somma] = ['fis.p11.treno30', 'fis.p11.palla10', 'fis.p11.fermo40'].map(numero);
  assert.equal(v + u, somma);
  const treno = frecce('verde'), palla = frecce('arancio')[0], terra = frecce('rosso')[0];
  assert.equal(treno.length, 2);
  const k = lunghezza(treno[0]) / v;
  for (const f of treno) assert.ok(vic(lunghezza(f), v * k, 0.11));
  assert.ok(vic(lunghezza(palla), u * k, 0.11), 'palla in scala');
  assert.ok(vic(lunghezza(terra), somma * k, 0.11), 'a terra: la somma');
  for (const f of [...treno, palla, terra]) assert.ok(vic(f.da.y, f.a.y) && f.a.x > f.da.x, 'tutte verso destra');
  for (const l of LINGUE) assert.deepEqual([v, u, somma].map((x, i) => A.numeriIn(DICT[l][['fis.p11.treno30', 'fis.p11.palla10', 'fis.p11.fermo40'][i]], l)[0]), [v, u, somma]);
  const luce = frecce('giallo');
  assert.equal(luce.length, 1, 'una sola freccia della luce');
  const sopra = testi(nome).find((t) => t.chiave === 'fis.p11.luceTreno'), sotto = testi(nome).find((t) => t.chiave === 'fis.p11.luceFermo');
  const mx = (luce[0].da.x + luce[0].a.x) / 2;
  assert.ok(vic(sopra.p.x, mx, 0.6) && vic(sotto.p.x, mx, 0.6) && sopra.p.y < luce[0].da.y && sotto.p.y > luce[0].da.y, 'le due scritte sulla stessa freccia');
  for (const l of LINGUE) for (const k2 of ['fis.p11.luceTreno', 'fis.p11.luceFermo']) assert.ok(/\bc$/.test(DICT[l][k2]), `${k2} (${l}) finisce con c`);
});

test('l’orologio a luce: fermo, il lampo va su per L; in moto, fa la diagonale mentre l’orologio avanza: orizzontale : diagonale = 0,6 e diagonale : L = 1,25 = 1 : √(1 − 0,6²), come scrivono le parole', () => {
  const nome = 'fis-p11-orologio';
  const lampi = grezze(nome).filter((q) => q.t === 'freccia' && q.tinta === 'giallo');
  assert.equal(lampi.length, 3);
  const fermo = lampi.find((f) => vic(f.da.x, f.a.x));
  const diag = lampi.filter((f) => f !== fermo).sort((a, b) => a.da.x - b.da.x);
  const specchi = grezze(nome).filter((q) => q.t === 'linea' && q.spessore === 3);
  const ySpecchi = [...new Set(specchi.map((q) => q.da.y))].sort((a, b) => a - b);
  assert.equal(ySpecchi.length, 2);
  const L = ySpecchi[1] - ySpecchi[0];
  // Le frecce partono e arrivano a 3 unità dagli specchi: il percorso vero va da specchio a specchio.
  assert.ok(vic(fermo.da.y - fermo.a.y + 6, L, 0.11), 'fermo: su per L');
  const dx = diag[0].a.x - diag[0].da.x;
  assert.ok(vic(diag[1].a.x - diag[1].da.x, dx, 0.11), 'stesso passo');
  const lung = Math.hypot(dx, L);
  const beta = dx / lung, g = lung / L;
  assert.ok(vic(beta, 0.6, 1e-3) && vic(g, 1.25, 1e-3) && vic(g, gammaQui(beta), 1e-3), `β = ${beta}, γ = ${g}`);
  // Gli specchi dell'orologio in moto stanno nelle tre posizioni, a un passo dx l'una dall'altra.
  const xMoto = [...new Set(specchi.map((q) => (q.da.x + q.a.x) / 2))].sort((a, b) => a - b).slice(1);
  assert.deepEqual(xMoto.map((x) => x - xMoto[0]), [0, dx, 2 * dx]);
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.orologioMoto'], l), [0.6]);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.orologioNota'], l), [150, 120, 1.25]);
  }
});

test('il fattore γ: dalla scala delle tacche ogni punto della curva è 1 : √(1 − β²) entro 0,6 unità; i tre punti blu sono quelli della tabella (0,6 → 1,25; 0,866 → 2; 0,98 → 5); la tratteggiata sta a v = c', () => {
  const nome = 'fis-p11-gamma';
  const sy = scalaDaScritte(nome, [1, 2, 3, 4, 5, 6, 7], false, testi(nome).find((t) => t.testo === '3').p.x);
  const zero = testi(nome).find((t) => t.testo === '0'), uno = testi(nome).find((t) => t.testo === '1' && t.p.y === zero.p.y);
  const mezzo = testi(nome).find((t) => t.chiave === 'fis.p11.d05');
  const xB = (b) => zero.p.x + b * (uno.p.x - zero.p.x);
  assert.ok(vic(mezzo.p.x, xB(0.5), 0.11), 'la tacca 0,5 a metà');
  const yG = (g) => sy.a + sy.b * g;
  const curva = grezze(nome).find((q) => q.t === 'poly' && q.bordo === 'rosso').punti;
  // Distanza vera dalla curva (campionata fitta qui): dove la curva sale ripida, l'arrotondamento a 0,1 sposta molto la y.
  const vera = [];
  for (let i = 0; i <= 20000; i++) { const b = (0.995 * i) / 20000; vera.push({ x: xB(b), y: yG(gammaQui(b)) }); }
  for (const p of curva) {
    const b = (p.x - zero.p.x) / (uno.p.x - zero.p.x);
    const dist = Math.min(...vera.map((q) => Math.hypot(q.x - p.x, q.y - p.y)));
    assert.ok(b >= 0 && b < 1 && dist < 0.6, `curva a β = ${b.toFixed(3)}: ${dist.toFixed(2)} unità`);
  }
  const tabella = [[0.6, 1.25], [0.866, 2], [0.98, 5]];
  const punti = grezze(nome).filter((q) => q.t === 'cerchio' && q.riempi === 'blu').sort((a, b) => a.c.x - b.c.x);
  assert.equal(punti.length, 3);
  punti.forEach((q, i) => {
    const [b, g] = tabella[i];
    assert.ok(vic(q.c.x, xB(b), 0.11) && Math.abs(q.c.y - yG(gammaQui(b))) < 0.6, `punto ${b}`);
    // La tabella di Wikipedia arrotonda (0,98 → 5, esatto 5,025).
    assert.ok(Math.abs(gammaQui(b) - g) < 0.03, 'la tabella è giusta');
  });
  const limite = grezze(nome).find((q) => q.t === 'linea' && q.tratteggio);
  assert.ok(vic(limite.da.x, xB(1), 0.11) && vic(limite.a.x, xB(1), 0.11), 'tratteggiata a v = c');
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.puntoOrologio'], l), [1.25]);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.punto2'], l), [0.866, 2]);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.puntoMuoni'], l), [5]);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.d05'], l), [0.5]);
  }
});

test('massa ed energia: 1 g · c² ≈ 9 · 10¹³ J ≈ 25 milioni di kWh ≈ un anno per 5500 economie domestiche da 4500 kWh (calcolato qui); la griglia ha 1000 caselle e una sola rossa, lo 0,1 %', () => {
  const nome = 'fis-p11-equivalenza';
  const J = 0.001 * c * c, kWh = J / 3.6e6;
  assert.ok(vic(J / 1e13, 9, 0.02), `${J} J`);
  assert.ok(testi(nome).some((t) => t.testo === '9 · 10¹³ J'));
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.kWh25'], l), [25000000]);
    const n = A.numeriIn(DICT[l]['fis.p11.case'], l);
    assert.deepEqual(n, [5500, 4500]);
    assert.equal(Math.round(kWh / 4500 / 100) * 100, 5500);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.fissioneNota'], l), [0.1]);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.unaSuMille'], l), [1, 1000, 0.1]);
  }
  assert.equal(Math.round(kWh / 1e6), 25);
  const griglia = punti(grezze(nome).find((q) => q.t === 'path' && q.bordo === 'tenue').d);
  const verticali = griglia.filter((p) => p.cmd === 'V'), orizzontali = griglia.filter((p) => p.cmd === 'H');
  const xs = verticali.map((p) => p.x).sort((a, b) => a - b), ys = orizzontali.map((p) => p.y).sort((a, b) => a - b);
  const lato = xs[1] - xs[0];
  for (let i = 1; i < xs.length; i++) assert.ok(vic(xs[i] - xs[i - 1], lato));
  for (let i = 1; i < ys.length; i++) assert.ok(vic(ys[i] - ys[i - 1], lato));
  assert.equal((xs.length - 1) * (ys.length - 1), 1000, 'mille caselle');
  const rosse = grezze(nome).filter((q) => q.t === 'poly' && q.riempi === 'rosso');
  assert.equal(rosse.length, 1, 'una sola casella rossa');
  const r = rosse[0].punti;
  assert.ok(vic(r[1].x - r[0].x, lato) && vic(r[2].y - r[1].y, lato), 'grande una casella');
  assert.ok(xs.includes(r[0].x) && ys.includes(r[0].y), 'allineata alla griglia');
});

// ---------------------------------------------------------------------------
// Blocco C: il nucleo
// ---------------------------------------------------------------------------

// Le masse del NIST, scritte di nuovo qui (non lette dal file delle figure).
const MH = 1.00782503223, MN = 1.00866491606, UMEV = 931.49410372;
const NUCLIDI = { '²H': [1, 2, 2.01410177812], '⁴He': [2, 4, 4.00260325413], '¹²C': [6, 12, 12], '⁵⁶Fe': [26, 56, 55.93493633], '²³⁵U': [92, 235, 235.0439301] };
const legameQui = ([Z, A, m]) => ((Z * MH + (A - Z) * MN - m) * UMEV) / A;
const cerchiDi = (nome, filtro) => grezze(nome).filter((q) => q.t === 'cerchio' && filtro(q));
const frecceDi = (nome, tinta) => grezze(nome).filter((q) => q.t === 'freccia' && q.tinta === tinta);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const P = (x, y) => ({ x, y });

test('il nucleo: dalle tacche, ogni punto blu sta all’energia di legame per nucleone ricalcolata qui con le masse del NIST (entro 0,6 unità); il ferro 56 è il più in alto; la fusione va verso A più grandi, la fissione verso A più piccoli, tutte e due verso il ferro', () => {
  const nome = 'fis-p11-nucleo';
  const yAsse = testi(nome).find((t) => t.testo === '50').p.y, xAsse = testi(nome).find((t) => t.testo === '8').p.x;
  const sx = scalaDaScritte(nome, [0, 50, 100, 150, 200], true, yAsse), sy = scalaDaScritte(nome, [0, 2, 4, 6, 8], false, xAsse);
  const punti = cerchiDi(nome, (q) => q.riempi === 'blu');
  assert.equal(punti.length, 5);
  const valori = {};
  for (const [sim, dati] of Object.entries(NUCLIDI)) {
    const v = legameQui(dati), atteso = P(sx.a + sx.b * dati[1], sy.a + sy.b * v);
    const p = punti.find((q) => dist(q.c, atteso) < 0.6);
    assert.ok(p, `${sim}: punto a (${atteso.x.toFixed(1)}; ${atteso.y.toFixed(1)})`);
    const et = testi(nome).find((t) => t.testo === sim);
    assert.ok(et && dist(et.p, p.c) < 20, `${sim}: etichetta vicina al suo punto`);
    valori[sim] = v;
  }
  // I valori noti: deuterio circa 1,1 MeV, elio 4 circa 7,1, ferro 56 circa 8,8.
  assert.ok(vic(valori['²H'], 1.112, 0.001) && vic(valori['⁴He'], 7.074, 0.001) && vic(valori['⁵⁶Fe'], 8.790, 0.001));
  const alto = Object.entries(valori).sort((a, b) => b[1] - a[1])[0][0];
  assert.equal(alto, '⁵⁶Fe');
  const xFe = sx.a + sx.b * 56;
  const [fus] = frecceDi(nome, 'rosso'), [fis] = frecceDi(nome, 'verde');
  assert.ok(fus.a.x > fus.da.x && fus.a.x < xFe && vic(fus.a.y, fus.da.y), 'fusione: verso destra, a sinistra del ferro');
  assert.ok(fis.a.x < fis.da.x && fis.a.x > xFe && vic(fis.a.y, fis.da.y), 'fissione: verso sinistra, a destra del ferro');
  const sfus = testi(nome).find((t) => t.chiave === 'fis.p11.fusione'), sfis = testi(nome).find((t) => t.chiave === 'fis.p11.fissione');
  assert.ok(dist(sfus.p, fus.da) < 20 && dist(sfis.p, fis.da) < 20, 'ogni parola accanto alla sua freccia');
});

test('le radiazioni: carta, alluminio e piombo in quest’ordine; il raggio alfa si ferma prima della carta, il beta dopo la carta e prima dell’alluminio, il gamma attraversa tutto e dopo il piombo continua più sottile', () => {
  const nome = 'fis-p11-radiazioni';
  const lastra = (riempi) => {
    const q = grezze(nome).find((r) => r.t === 'poly' && r.riempi === riempi);
    const xs = q.punti.map((p) => p.x);
    return { x0: Math.min(...xs), x1: Math.max(...xs) };
  };
  const carta = lastra('chiaro'), all = lastra('grigio'), pb = lastra('inchiostro');
  assert.ok(carta.x1 < all.x0 && all.x1 < pb.x0, 'ordine delle lastre');
  const [alfa] = frecceDi(nome, 'rosso'), [beta] = frecceDi(nome, 'blu');
  assert.ok(alfa.a.x < carta.x0, 'alfa fermato dalla carta');
  assert.ok(beta.a.x > carta.x1 && beta.a.x < all.x0, 'beta passa la carta e si ferma all’alluminio');
  const gSeg = grezze(nome).find((q) => q.t === 'linea' && q.tinta === 'viola');
  const [gDopo] = frecceDi(nome, 'viola');
  assert.ok(gSeg.da.x < carta.x0 && vic(gSeg.a.x, pb.x0, 1.5), 'gamma attraversa carta e alluminio fino al piombo');
  assert.ok(gDopo.da.x >= pb.x1 && gDopo.a.x > gDopo.da.x, 'gamma continua dopo il piombo');
  assert.ok(gDopo.spessore < gSeg.spessore, 'indebolito');
  assert.ok(vic(alfa.da.y, alfa.a.y) && vic(beta.da.y, beta.a.y) && vic(gSeg.da.y, gDopo.a.y), 'raggi orizzontali');
  for (const [sim, tinta, y] of [['α', 'rosso', alfa.a.y], ['β', 'blu', beta.a.y], ['γ', 'viola', gSeg.a.y]]) {
    const t = testi(nome).find((q) => q.testo === sim);
    assert.ok(t && t.tinta === tinta && Math.abs(t.p.y - y) < 16, `${sim} sopra il suo raggio, del suo colore`);
  }
  for (const [chiave, l] of [['fis.p11.carta', carta], ['fis.p11.alluminio', all], ['fis.p11.piombo', pb]]) {
    const t = testi(nome).find((q) => q.chiave === chiave);
    assert.ok(t.p.x > l.x0 - 0.1 && t.p.x < l.x1 + 0.1, `${chiave} sotto la sua lastra`);
  }
});

test('le dosi: tre barre in scala (dalle tacche) lunghe 1,69, 6 e 12 mSv, i valori dell’UFSP scritti di nuovo qui, e ogni scritta porta il suo numero nelle quattro lingue', () => {
  const nome = 'fis-p11-dosi';
  const yAsse = testi(nome).find((t) => t.testo === '10').p.y;
  const sx = scalaDaScritte(nome, [0, 2, 4, 6, 8, 10, 12], true, yAsse);
  const attese = [['verde', 1.69, 'fis.p11.doseMedici'], ['blu', 6, 'fis.p11.doseMedia'], ['rosso', 12, 'fis.p11.doseTC']];
  let yPrima = -1;
  for (const [bordo, mSv, chiave] of attese) {
    const b = grezze(nome).find((q) => q.t === 'poly' && q.bordo === bordo);
    const xs = b.punti.map((p) => p.x), ys = b.punti.map((p) => p.y);
    assert.ok(vic(Math.min(...xs), sx.a, 0.3), `${chiave}: parte da 0`);
    assert.ok(vic(Math.max(...xs) - Math.min(...xs), mSv * sx.b, 0.3), `${chiave}: ${mSv} mSv`);
    const t = testi(nome).find((q) => q.chiave === chiave);
    assert.ok(t.p.y < Math.min(...ys) && Math.min(...ys) - t.p.y < 16, `${chiave}: scritta sopra la barra`);
    assert.ok(Math.min(...ys) > yPrima, 'dall’alto in basso, dalla più corta alla più lunga');
    yPrima = Math.min(...ys);
    for (const l of LINGUE) assert.ok(A.numeriIn(DICT[l][chiave], l).includes(mSv), `${chiave} (${l})`);
  }
});

test('il dimezzamento: dalle tacche, la curva rossa è 100 · (1/2)ⁿ entro 0,6 unità; i punti a 2, 3 e 4 tempi valgono 25, 12,5 e 6,25 %; Ötzi, morto verso il 3230 a.C., ha 5256 anni (senza anno zero) e il suo punto verde sta a circa 53 %', () => {
  const nome = 'fis-p11-dimezzamento';
  const yAsse = testi(nome).find((t) => t.testo === '3').p.y, xAsse = testi(nome).find((t) => t.testo === '75').p.x;
  const sx = scalaDaScritte(nome, [0, 1, 2, 3, 4, 5], true, yAsse), sy = scalaDaScritte(nome, [0, 25, 50, 75, 100], false, xAsse);
  const curva = grezze(nome).find((q) => q.t === 'poly' && q.bordo === 'rosso');
  assert.ok(curva.punti.length > 30);
  for (const p of curva.punti) {
    const n = (p.x - sx.a) / sx.b;
    assert.ok(vic(p.y, sy.a + sy.b * 100 * 0.5 ** n, 0.6), `curva a n = ${n.toFixed(2)}`);
  }
  const rossi = cerchiDi(nome, (q) => q.riempi === 'rosso');
  assert.equal(rossi.length, 3);
  for (const [n, perc] of [[2, 25], [3, 12.5], [4, 6.25]]) assert.ok(rossi.some((q) => dist(q.c, P(sx.a + sx.b * n, sy.a + sy.b * perc)) < 0.3), `${perc} %`);
  const anni = 3230 + 2027 - 1, nO = anni / 5730, pO = 100 * 0.5 ** nO;
  assert.equal(Math.round(pO), 53);
  const [verde] = cerchiDi(nome, (q) => q.riempi === 'verde');
  assert.ok(dist(verde.c, P(sx.a + sx.b * nO, sy.a + sy.b * pO)) < 0.3, 'il punto di Ötzi');
  const guide = grezze(nome).filter((q) => q.t === 'linea' && q.tinta === 'verde' && q.tratteggio);
  assert.equal(guide.length, 2, 'due tratteggi verso gli assi');
  const vert = guide.find((g) => vic(g.da.x, g.a.x, 0.05)), oriz = guide.find((g) => vic(g.da.y, g.a.y, 0.05));
  assert.ok(vert && vic(vert.da.x, verde.c.x, 0.05) && vic(Math.max(vert.da.y, vert.a.y), sy.a, 0.05) && vic(Math.min(vert.da.y, vert.a.y), verde.c.y, 0.05), 'dall’asse del tempo, dritta fino a Ötzi');
  assert.ok(oriz && vic(oriz.da.y, verde.c.y, 0.05) && vic(Math.min(oriz.da.x, oriz.a.x), sx.a, 0.05) && vic(Math.max(oriz.da.x, oriz.a.x), verde.c.x, 0.05), 'dall’asse delle percentuali, dritta fino a Ötzi');
  // I dati della figura, bloccati: un anno in più (l’anno zero) sposterebbe il punto di appena 0,01 unità.
  assert.equal(FP.DATI_P11C.dimezzamento.otziAnni, anni);
  assert.equal(FP.DATI_P11C.dimezzamento.T, 5730);
  for (const l of LINGUE) {
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.otzi'], l), [53]);
    assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.tempiDimezzamento'], l), [1, 5730]);
  }
});

test('la reazione a catena: 1, 2 e 4 nuclei spaccati; ogni nucleo dopo il primo riceve una sola freccia di neutrone, ogni nucleo ne manda due; in tutto 1 + 2 + 4 + 8 = 15 neutroni, e la nota dice 2 nel disegno e 2,5 in media', () => {
  const nome = 'fis-p11-fissione';
  const yLeg = testi(nome).find((t) => t.chiave === 'fis.p11.frammenti').p.y;
  const rossi = cerchiDi(nome, (q) => q.riempi === 'pienoRosso' && !vic(q.c.y, yLeg));
  const nuclei = rossi.map((r) => {
    assert.ok(cerchiDi(nome, (q) => q.riempi === 'pienoOcra' && vic(q.c.y, r.c.y) && vic(q.c.x, r.c.x + 8)).length === 1, 'due frammenti accanto');
    return P(r.c.x + 4, r.c.y);
  });
  const colonne = [...new Set(nuclei.map((p) => p.x))].sort((a, b) => a - b);
  assert.deepEqual(colonne.map((x) => nuclei.filter((p) => p.x === x).length), [1, 2, 4]);
  const frecce = frecceDi(nome, 'grigio').filter((f) => !vic(f.da.y, yLeg));
  assert.equal(frecce.length, 15);
  const ricevute = new Map(nuclei.map((p) => [p, 0])), mandate = new Map(nuclei.map((p) => [p, 0]));
  for (const f of frecce) {
    const da = nuclei.find((p) => vic(dist(p, f.da), 11, 0.2));
    const a = nuclei.find((p) => vic(dist(p, f.a), 11, 0.2));
    if (da) mandate.set(da, mandate.get(da) + 1); else assert.ok(f.da.x < colonne[0], 'il primo neutrone arriva da sinistra');
    if (a) {
      ricevute.set(a, ricevute.get(a) + 1);
      assert.ok(!da || a.x > da.x, 'i neutroni vanno avanti');
    } else assert.ok(f.a.x > colonne[2], 'dall’ultima colonna, verso altre fissioni');
  }
  for (const p of nuclei) {
    assert.equal(ricevute.get(p), 1, 'un neutrone per nucleo');
    assert.equal(mandate.get(p), 2, 'due neutroni da ogni nucleo');
  }
  for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l]['fis.p11.mediaNeutroni'], l), [2, 2.5]);
});

test('la produzione elettrica 2025: cinque barre nella stessa scala, lunghe come le percentuali dell’UFE scritte di nuovo qui (la più piccola, 0,2 %, ha almeno la larghezza di una riga); la somma fa 100 % e l’idroelettrico è 24,2 + 31,3', () => {
  const nome = 'fis-p11-produzione';
  const UFE = [['fis.p11.idro', 55.5], ['fis.p11.nucleare', 27.2], ['fis.p11.fotovoltaico', 11.8], ['fis.p11.termico', 5.3], ['fis.p11.eolico', 0.2]];
  assert.ok(vic(UFE.reduce((s, [, v]) => s + v, 0), 100, 1e-9));
  assert.ok(vic(24.2 + 31.3, 55.5, 1e-9));
  const barre = grezze(nome).filter((q) => q.t === 'poly' && q.chiusa);
  assert.equal(barre.length, 5);
  const lungo = (b) => Math.max(...b.punti.map((p) => p.x)) - Math.min(...b.punti.map((p) => p.x));
  const x0 = Math.min(...barre[0].punti.map((p) => p.x)), scala = lungo(barre[0]) / 55.5;
  UFE.forEach(([chiave, perc], i) => {
    const b = barre[i], yb = (b.punti[0].y + b.punti[2].y) / 2;
    assert.ok(vic(Math.min(...b.punti.map((p) => p.x)), x0), `${chiave}: parte dall’asse`);
    if (perc >= 1) assert.ok(vic(lungo(b), perc * scala, 0.15), `${chiave}: ${perc} %`);
    else assert.ok(lungo(b) <= 2, `${chiave}: sottilissima`);
    const nomeT = testi(nome).find((q) => q.chiave === chiave), percT = testi(nome).find((q) => q.chiave === chiave + 'P');
    assert.ok(vic(nomeT.p.y, yb) && nomeT.p.x < x0, `${chiave}: nome a sinistra`);
    assert.ok(vic(percT.p.y, yb) && percT.p.x > x0 + lungo(b), `${chiave}: percentuale a destra`);
    for (const l of LINGUE) assert.deepEqual(A.numeriIn(DICT[l][chiave + 'P'], l), [perc], `${chiave} (${l})`);
  });
});

test('i quark: il protone ha u, u, d e il neutrone u, d, d (scritti di nuovo qui); ogni quark porta la sua carica (+2/3 per u, −1/3 per d) e la riga sotto fa la somma giusta: +1 per il protone, 0 per il neutrone', () => {
  const nome = 'fis-p11-quark';
  const ATTESI = { 'fis.p11.protone': ['u', 'u', 'd'], 'fis.p11.neutrone': ['u', 'd', 'd'] };
  const grandi = cerchiDi(nome, (q) => q.r > 40);
  assert.equal(grandi.length, 2);
  const carica = { u: '+2/3', d: '−1/3' }, terzi = { u: 2, d: -1 };
  for (const g of grandi) {
    const titolo = testi(nome).find((t) => t.chiave && vic(t.p.x, g.c.x) && t.p.y < g.c.y - g.r);
    assert.ok(titolo, 'nome della particella sopra');
    const dentro = testi(nome).filter((t) => (t.testo === 'u' || t.testo === 'd') && dist(t.p, g.c) < g.r);
    assert.deepEqual(dentro.map((t) => t.testo).sort(), ATTESI[titolo.chiave].slice().sort(), titolo.chiave);
    for (const q of dentro) {
      const piccolo = cerchiDi(nome, (c) => c.r < 20 && dist(c.c, q.p) < 0.5);
      assert.equal(piccolo.length, 1, 'ogni lettera nel suo cerchietto');
      const ch = testi(nome).filter((t) => t.testo === carica[q.testo] && dist(t.p, q.p) < 24);
      assert.equal(ch.length, 1, `la carica di ${q.testo} accanto`);
    }
    const somma = dentro.reduce((s, t) => s + terzi[t.testo], 0) / 3;
    const riga = testi(nome).find((t) => vic(t.p.x, g.c.x) && t.p.y > g.c.y + g.r && t.testo.includes('='));
    assert.equal(riga.testo.split('=').pop().trim(), somma > 0 ? `+${somma}` : String(somma));
    assert.equal(somma, titolo.chiave === 'fis.p11.protone' ? 1 : 0);
  }
});

test('le figure sono larghe al massimo 400 punti, perché sul telefono le scritte restino leggibili', () => {
  for (const nome of NOMI) assert.ok(F.figura(nome).w <= 400, `${nome}: ${F.figura(nome).w}`);
});

test('le parole: tutte le chiavi fis.p11.* nelle quattro lingue, con la virgola o il punto giusti, e le figure usano solo chiavi che esistono', () => {
  const chiavi = Object.keys(DICT.it).filter((k) => k.startsWith('fis.p11.'));
  assert.equal(chiavi.length, 115);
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
    const { w, h: alto } = F.figura(nome);
    for (const q of testi(nome)) for (const l of LINGUE) {
      const r = A.riquadro(q, scritta(q, l), 0.45);
      if (r.x0 < 0 || r.x1 > w || r.y0 < 0 || r.y1 > alto) guai.push(`${nome} (${l}): « ${scritta(q, l)} »`);
    }
  }
  assert.deepEqual(guai, []);
});

test('le figure sono quelle delle lezioni, tutte registrate', () => {
  assert.deepEqual(NOMI.slice().sort(), ['fis-p11-bohr', 'fis-p11-corponero', 'fis-p11-cronologia', 'fis-p11-dimezzamento', 'fis-p11-dosi', 'fis-p11-equivalenza', 'fis-p11-fenditure', 'fis-p11-fissione', 'fis-p11-fotoelettrico', 'fis-p11-gamma', 'fis-p11-lamina', 'fis-p11-luci', 'fis-p11-modelli', 'fis-p11-nucleo', 'fis-p11-orologio', 'fis-p11-produzione', 'fis-p11-quark', 'fis-p11-radiazioni', 'fis-p11-velocita']);
});
