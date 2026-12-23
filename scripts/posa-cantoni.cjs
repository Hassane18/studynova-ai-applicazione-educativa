// Trova dove scrivere i nomi sulle carte dei 26 cantoni e scrive
// src/lib/geometry/cantoniPosti.ts.
//
// Uso, dopo « npm run test:math » (che compila src/lib in .math-build):
//   node scripts/posa-cantoni.cjs
//   npm run test:math
// La seconda compilazione prende le posizioni nuove; il test cantoni.test.cjs
// rifà tutti i controlli sul disegno.
//
// Le scritte si misurano come le misurano i test (tests/aiuti-figure.cjs):
// larghe 0,55 · corpo per lettera, alte 0,38 · corpo sopra e sotto il centro
// contro le linee, 0,45 · corpo contro le altre scritte. Per i nomi dei paesi,
// che cambiano con la lingua, conta la lingua in cui sono più lunghi.
const fs = require('node:fs');
const path = require('node:path');
const A = require('../tests/aiuti-figure.cjs');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
const C = require(path.join(dir, 'geometry', 'cantoni.js'));
const FC = require(path.join(dir, 'geometry', 'figureCantoni.js'));
const LU = require(path.join(dir, 'geometry', 'cantoniLuoghi.js'));
const S = require(path.join(dir, 'geometry', 'figureSvg.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const LINGUE = ['it', 'fr', 'de', 'en'];
const SICUREZZA = 0.4;
const largo = (t, corpo) => t.length * corpo * 0.55;
const lunghezzaMax = (chiave) => Math.max(...LINGUE.map((l) => DICT[l][chiave].length));

// La scatola di una scritta (centro, ancora) con un margine.
function scatola(x, y, w, corpo, ancora, alto, m) {
  const x0 = ancora === 'fine' ? x - w : ancora === 'inizio' ? x : x - w / 2;
  return { x0: x0 - m, x1: x0 + w + m, y0: y - corpo * alto - m, y1: y + corpo * alto + m };
}
const sovrapposte = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const dentroScatola = (a, s) => a.x0 >= s.x0 && a.x1 <= s.x1 && a.y0 >= s.y0 && a.y1 <= s.y1;

function posa(sigla, tol) {
  const k0 = FC.pezziCarta(sigla, tol, 0);
  // L'angolo della piccola Svizzera: dove copre meno cantone e nessun simbolo.
  const tutti = [k0.cantone, ...k0.vicini.map((v) => v.anelli)];
  let angolo = 0;
  let meglio = Infinity;
  for (let a = 0; a < 4; a++) {
    const b = FC.boxInserto(k0.cornice, a);
    let costo = 0;
    for (let x = b.x0; x <= b.x1; x += 3) {
      for (let y = b.y0; y <= b.y1; y += 3) {
        const p = { x, y };
        if (C.dentroAnelli(p, k0.cantone)) costo += 10;
        else if (tutti.some((an) => C.dentroAnelli(p, an))) costo += 1;
      }
    }
    for (const q of [...k0.luoghi.map((l) => l.p), k0.vetta.p]) {
      if (q.x > b.x0 - 30 && q.x < b.x1 + 30 && q.y > b.y0 - 12 && q.y < b.y1 + 12) costo += 1000;
    }
    if (costo < meglio) { meglio = costo; angolo = a; }
  }
  // Il disegno senza scritte: le sue linee sono gli ostacoli.
  const vuoto = { tol, angolo, luoghi: k0.luoghi.map(() => [0, 0, 'mezzo']), vetta: [0, 0], vicini: {}, paesi: {} };
  const k = FC.pezziCarta(sigla, tol, angolo);
  const prims = F.espandi(FC.cartaCantone(sigla, vuoto).prims).filter((q) => q.t !== 'testo');
  const linee = A.contorni(prims);
  const ins = k.inserto.box;
  const dentro = { x0: k.cornice.x0 + 2, x1: k.cornice.x1 - 2, y0: k.cornice.y0 + 2, y1: k.cornice.y1 - 2 };
  const fatte = [];
  const libera = (x, y, w, corpo, ancora) => {
    const b = scatola(x, y, w, corpo, ancora, 0.38, 0);
    if (!dentroScatola(b, dentro)) return false;
    if (sovrapposte(scatola(x, y, w, corpo, ancora, 0.38, 2), ins)) return false;
    if (linee.some((s) => A.entra(scatola(x, y, w, corpo, ancora, 0.38, s.sp / 2 + 1 + SICUREZZA), s.da, s.a))) return false;
    const b45 = scatola(x, y, w, corpo, ancora, 0.45, 1);
    return !fatte.some((f) => sovrapposte(b45, f));
  };
  const segna = (x, y, w, corpo, ancora) => fatte.push(scatola(x, y, w, corpo, ancora, 0.45, 0));
  // Una scritta (o un blocco di righe) accanto a un simbolo: sedici direzioni,
  // prima vicino e poi via via più lontano. Il centro del blocco si sposta in
  // quella direzione finché il blocco non lascia libero il simbolo.
  const DIREZIONI = [0, 180, 45, -45, 135, -135, 90, -90, 22.5, -22.5, 157.5, -157.5, 67.5, -67.5, 112.5, -112.5];
  const accanto = (p, righe, corpo, raggio, interlinea = 0) => {
    const w = Math.max(...righe.map((t) => largo(t, corpo)));
    const n = righe.length;
    const meta = (n - 1) * interlinea / 2 + corpo * 0.45;
    const t = (v) => Math.round(v * 10) / 10;
    // Vicino al simbolo la scritta basta; più lontano serve una lineetta di richiamo.
    for (const giro of [0, 2, 4, 7, 10, 14, 18, 24, 30, 38, 46]) {
      const d = raggio + 2.6 + giro;
      const richiamo = giro >= 7;
      for (const gradi of DIREZIONI) {
        const u = { x: Math.cos((gradi * Math.PI) / 180), y: -Math.sin((gradi * Math.PI) / 180) };
        const c = { x: t(p.x + u.x * (d + Math.abs(u.x) * w / 2)), y: t(p.y + u.y * (d + Math.abs(u.y) * meta)) };
        const ys = righe.map((_, i) => t(c.y + (i - (n - 1) / 2) * interlinea));
        if (!ys.every((y) => libera(c.x, y, w, corpo, 'mezzo'))) continue;
        if (!richiamo) { ys.forEach((y) => segna(c.x, y, w, corpo, 'mezzo')); return n === 1 ? [c.x, ys[0], 'mezzo'] : [c.x, c.y]; }
        // La lineetta va dal bordo del simbolo al bordo del blocco di scritte, con un po' d'aria.
        const da = { x: t(p.x + u.x * (raggio + 1.2)), y: t(p.y + u.y * (raggio + 1.2)) };
        const sx = (w / 2 + 2.2) / Math.max(Math.abs(u.x), 1e-9);
        const sy = (meta + 2.2) / Math.max(Math.abs(u.y), 1e-9);
        const a = { x: t(c.x - u.x * Math.min(sx, sy)), y: t(c.y - u.y * Math.min(sx, sy)) };
        if (fatte.some((f) => C.segmentoInScatola({ x0: f.x0 - 1.4, x1: f.x1 + 1.4, y0: f.y0 - 1.4, y1: f.y1 + 1.4 }, da, a))) continue;
        // e non sfiora nemmeno le sue scritte
        if (ys.some((y) => C.segmentoInScatola(scatola(c.x, y, w, corpo, 'mezzo', 0.38, 0.35 + 1 + SICUREZZA), da, a))) continue;
        if (simboli.some((q) => q !== p && C.distanzaSegmento(q, da, a) < 4.5)) continue;
        ys.forEach((y) => segna(c.x, y, w, corpo, 'mezzo'));
        linee.push({ da, a, sp: 0.7, cosa: 'linea' });
        return n === 1 ? [c.x, ys[0], 'mezzo', da.x, da.y, a.x, a.y] : [c.x, c.y, da.x, da.y, a.x, a.y];
      }
    }
    return null;
  };
  const simboli = [...k.luoghi.map((l) => l.p), k.vetta.p];
  const luoghi = k.luoghi.map(() => null);
  luoghi[0] = accanto(k.luoghi[0].p, [k.luoghi[0].nome], FC.CORPO.capoluogo, 3);
  const vetta = accanto(k.vetta.p, FC.righeVetta(sigla), FC.CORPO.vetta, 4, FC.INTERLINEA_VETTA);
  k.luoghi.forEach((l, i) => { if (i > 0) luoghi[i] = accanto(l.p, [l.nome], FC.CORPO.luogo, 2.2); });
  // Gli ostacoli per le sigle e per i paesi: le linee, la piccola Svizzera e le scritte già messe.
  const lati = (b) => [[{ x: b.x0, y: b.y0 }, { x: b.x1, y: b.y0 }], [{ x: b.x1, y: b.y0 }, { x: b.x1, y: b.y1 }], [{ x: b.x1, y: b.y1 }, { x: b.x0, y: b.y1 }], [{ x: b.x0, y: b.y1 }, { x: b.x0, y: b.y0 }]];
  const ostacoli = () => [
    ...linee.map((s) => [s.da, s.a, s.sp / 2 + 1 + SICUREZZA]),
    ...lati(ins).map(([a, b]) => [a, b, 2]),
    ...fatte.flatMap((f) => lati(f).map(([a, b]) => [a, b, 1.5])),
    ...lati(dentro).map(([a, b]) => [a, b, 0.5]),
  ];
  const vicini = {};
  for (const v of k.vicini) {
    if (!C.vicini(sigla).includes(v.sigla)) continue;
    const w = largo(v.sigla, FC.CORPO.vicino);
    const p = C.posaScritta(v.anelli, ostacoli(), w, FC.CORPO.vicino * 0.76, 0, 1);
    if (!p) continue;
    vicini[v.sigla] = [p.x, p.y];
    segna(p.x, p.y, w, FC.CORPO.vicino, 'mezzo');
  }
  // I paesi esteri: i punti della carta fuori dalla Svizzera e fuori dai laghi,
  // assegnati a un paese quando una sua città è almeno 1,5 volte più vicina di
  // quelle degli altri paesi (cantoniLuoghi.ts); per ogni paese il posto libero
  // più vicino al cantone.
  const paesi = {};
  const centro = C.baricentro(sigla);
  const cpx = k.px(centro);
  const ancore = LU.ANCORE_ESTERE.map((a) => ({ ...a, p: C.daGradi(a.lat, a.lon) }));
  const svizzera = [k.cantone, ...k.vicini.map((v) => v.anelli)];
  for (const paese of FC.PAESI) {
    const w = largo('x'.repeat(lunghezzaMax(FC.CHIAVE_PAESE[paese])), FC.CORPO.paese);
    const h = FC.CORPO.paese * 0.76;
    const ost = ostacoli();
    let migliore = null;
    let dist = Infinity;
    for (let y = dentro.y0 + h / 2; y <= dentro.y1 - h / 2; y += 2) {
      for (let x = dentro.x0 + w / 2; x <= dentro.x1 - w / 2; x += 2) {
        const p = { x, y };
        if (svizzera.some((an) => C.dentroAnelli(p, an)) || C.dentroAnelli(p, k.laghi)) continue;
        // il paese di questo punto: quello della città estera più vicina (in km)
        const km = { e: (x - k.px({ e: 0, n: 0 }).x) / k.pxKm, n: -(y - k.px({ e: 0, n: 0 }).y) / k.pxKm };
        const kmDa = (a) => Math.hypot(a.p.e - km.e, a.p.n - km.n);
        const mio = Math.min(...ancore.filter((a) => a.paese === paese).map(kmDa));
        const altro = Math.min(...ancore.filter((a) => a.paese !== paese).map(kmDa));
        if (mio * 1.5 > altro) continue;
        const b = { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 };
        if (ost.some(([a, c, m]) => C.segmentoInScatola({ x0: b.x0 - m, x1: b.x1 + m, y0: b.y0 - m, y1: b.y1 + m }, a, c))) continue;
        // tutta la scritta fuori dalla Svizzera e dai laghi
        const angoli = [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].map(([px, py]) => ({ x: px, y: py }));
        if (angoli.some((q) => svizzera.some((an) => C.dentroAnelli(q, an)) || C.dentroAnelli(q, k.laghi))) continue;
        const d = Math.hypot(x - cpx.x, y - cpx.y);
        if (d < dist) { dist = d; migliore = [Math.round(x * 10) / 10, Math.round(y * 10) / 10]; }
      }
    }
    if (migliore) {
      paesi[paese] = migliore;
      segna(migliore[0], migliore[1], w, FC.CORPO.paese, 'mezzo');
    }
  }
  return { tol, angolo, luoghi, vetta, vicini, paesi };
}

const out = {};
for (const sigla of C.SIGLE) {
  let fatto = null;
  for (const tol of [0.25, 0.35, 0.5, 0.7, 1.0, 1.4]) {
    const posti = posa(sigla, tol);
    if (!posti.vetta || !posti.luoghi[0]) { console.log(sigla, 'tol', tol, ': la vetta o il capoluogo non hanno posto'); continue; }
    F.registra('prova-cantone', FC.cartaCantone(sigla, posti));
    const lunghezza = Math.max(...LINGUE.map((l) => S.figuraSvg('prova-cantone', (c) => DICT[l][c]).length));
    if (lunghezza <= 11300) { fatto = posti; console.log(sigla, 'tol', tol, 'caratteri', lunghezza, 'luoghi senza posto:', posti.luoghi.map((q, i) => (q ? null : LU.LUOGHI[sigla][i].nome)).filter(Boolean).join(', ') || '-', '| vicini:', Object.keys(posti.vicini).join(' '), '| paesi:', Object.keys(posti.paesi).join(' ')); break; }
  }
  if (!fatto) throw new Error(`${sigla}: la carta resta troppo lunga`);
  out[sigla] = fatto;
}

const riga = (p) => JSON.stringify(p).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,/g, ', ').replace(/:  /g, ': ');
let ts = `// Dove scrivere i nomi sulle carte dei cantoni. FILE GENERATO da
// scripts/posa-cantoni.cjs: non correggerlo a mano, rilancia lo script.
// tol: la tolleranza dei confini in km; angolo: dove sta la piccola Svizzera;
// luoghi: [x, y, ancora] per ogni località di cantoniLuoghi.ts (null: non c'è posto).
import type { PostiCarta } from './figureCantoni';

export const POSTI_CARTE: Record<string, PostiCarta> = {
`;
for (const s of C.SIGLE) ts += `  ${s}: ${riga(out[s])},\n`;
ts += '};\n';
fs.writeFileSync(path.join(__dirname, '..', 'src', 'lib', 'geometry', 'cantoniPosti.ts'), ts);
console.log('scritto cantoniPosti.ts');
