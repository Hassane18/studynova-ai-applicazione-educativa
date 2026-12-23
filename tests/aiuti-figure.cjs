// Aiuti comuni ai controlli delle figure che hanno le parole nel dizionario.
//
// Non è un file di test: lo usano i test delle materie (scienze, economia e le
// prossime), così tutte misurano le scritte nello stesso modo. Una scritta è
// stimata larga 0,55 · corpo per lettera, nelle quattro lingue: le parole
// francesi e tedesche sono più lunghe di quelle italiane, e un difetto che in
// italiano non si vede esce fuori solo misurando tutte e quattro.
const LINGUE = ['it', 'fr', 'de', 'en'];

// I contorni di un disegno, come segmenti: linee, lati dei poligoni, curve
// dei tracciati, giri di cerchi ed ellissi. Contano quelli che si vedono: un
// bordo, oppure un riempimento di colore pieno (le punte delle frecce, il
// fumo). Un riempimento chiaro senza bordo è uno sfondo, sopra cui si scrive.
const COLORI_PIENI = new Set(['blu', 'verde', 'rosso', 'ocra', 'viola', 'arancio', 'celeste', 'rosa', 'grigio', 'giallo', 'base', 'tenue', 'inchiostro', 'inchiostroTenue']);
// I punti di un arco « A rx ry rotazione grande verso x y », come li
// costruisce la norma SVG (appendice F.6.5): prima il centro, poi gli angoli.
// Un arco ruotato (gli ovali inclinati delle teste delle note) si legge nel
// riferimento dell'ellisse e poi si gira indietro; con rotazione 0 i conti
// sono quelli di sempre.
function puntiArco(da, a, rx, ry, grande, verso, rotazione = 0) {
  const phi = (rotazione * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (da.x - a.x) / 2;
  const dy = (da.y - a.y) / 2;
  const x1 = rotazione === 0 ? dx : cos * dx + sin * dy;
  const y1 = rotazione === 0 ? dy : -sin * dx + cos * dy;
  if (x1 === 0 && y1 === 0) return [];
  let RX = Math.abs(rx);
  let RY = Math.abs(ry);
  const L = (x1 * x1) / (RX * RX) + (y1 * y1) / (RY * RY);
  if (L > 1) { RX *= Math.sqrt(L); RY *= Math.sqrt(L); }
  const num = RX * RX * RY * RY - RX * RX * y1 * y1 - RY * RY * x1 * x1;
  const den = RX * RX * y1 * y1 + RY * RY * x1 * x1;
  const k = Math.sqrt(Math.max(0, num / den)) * (grande === verso ? -1 : 1);
  const cx1 = (k * RX * y1) / RY;
  const cy1 = (-k * RY * x1) / RX;
  const cx = (rotazione === 0 ? cx1 : cos * cx1 - sin * cy1) + (da.x + a.x) / 2;
  const cy = (rotazione === 0 ? cy1 : sin * cx1 + cos * cy1) + (da.y + a.y) / 2;
  const angolo = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = angolo(1, 0, (x1 - cx1) / RX, (y1 - cy1) / RY);
  let giro = angolo((x1 - cx1) / RX, (y1 - cy1) / RY, (-x1 - cx1) / RX, (-y1 - cy1) / RY);
  if (verso === 0 && giro > 0) giro -= 2 * Math.PI;
  if (verso === 1 && giro < 0) giro += 2 * Math.PI;
  const punti = [];
  for (let i = 0; i <= 48; i++) {
    const t = t1 + (giro * i) / 48;
    if (rotazione === 0) punti.push({ x: cx + RX * Math.cos(t), y: cy + RY * Math.sin(t) });
    else punti.push({ x: cx + RX * Math.cos(t) * cos - RY * Math.sin(t) * sin, y: cy + RX * Math.cos(t) * sin + RY * Math.sin(t) * cos });
  }
  return punti;
}
// Un tracciato diventa una fila di segmenti. Solo comandi assoluti: un comando
// che non conosce fa fallire il test, invece di essere letto male in silenzio.
function segmentiTracciato(d) {
  const pezzi = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const seg = [];
  let i = 0;
  let cmd = '';
  let cur = null;
  let inizio = null;
  const n = () => Number(pezzi[i++]);
  const curva = (punto) => {
    let prima = cur;
    for (let k = 1; k <= 24; k++) {
      const q = punto(k / 24);
      seg.push([prima, q]);
      prima = q;
    }
  };
  while (i < pezzi.length) {
    if (/[A-Za-z]/.test(pezzi[i])) cmd = pezzi[i++];
    if (!'MLHVQCAZ'.includes(cmd)) throw new Error(`comando « ${cmd} » sconosciuto in « ${d} »`);
    if (cmd === 'Z') { if (cur && inizio) seg.push([cur, inizio]); cur = inizio; continue; }
    if (cmd === 'M') { cur = { x: n(), y: n() }; inizio = cur; cmd = 'L'; continue; }
    let fine;
    if (cmd === 'L') { fine = { x: n(), y: n() }; seg.push([cur, fine]); }
    else if (cmd === 'H') { fine = { x: n(), y: cur.y }; seg.push([cur, fine]); }
    else if (cmd === 'V') { fine = { x: cur.x, y: n() }; seg.push([cur, fine]); }
    else if (cmd === 'Q') {
      const c = { x: n(), y: n() };
      fine = { x: n(), y: n() };
      const a = cur;
      curva((t) => ({ x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * fine.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * fine.y }));
    } else if (cmd === 'C') {
      const c1 = { x: n(), y: n() };
      const c2 = { x: n(), y: n() };
      fine = { x: n(), y: n() };
      const a = cur;
      curva((t) => {
        const u = 1 - t;
        return { x: u ** 3 * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t ** 3 * fine.x, y: u ** 3 * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t ** 3 * fine.y };
      });
    } else {
      const rx = n();
      const ry = n();
      const rotazione = n();
      const grande = n();
      const verso = n();
      fine = { x: n(), y: n() };
      let prima = cur;
      for (const q of puntiArco(cur, fine, rx, ry, grande, verso, rotazione).slice(1)) { seg.push([prima, q]); prima = q; }
    }
    cur = fine;
  }
  return seg;
}
function contorni(p) {
  const out = [];
  const visibile = (q) => q.bordo || COLORI_PIENI.has(q.riempi);
  p.forEach((q, i) => {
    const sp = q.t === 'linea' || q.bordo ? (q.spessore ?? 1) : 0;
    const add = (da, a) => out.push({ i, da, a, sp, cosa: q.t });
    if (q.t === 'linea') add(q.da, q.a);
    else if (q.t === 'poly' && visibile(q)) {
      const k = q.punti.length;
      for (let j = 0; j < k - (q.chiusa === false ? 1 : 0); j++) add(q.punti[j], q.punti[(j + 1) % k]);
    } else if ((q.t === 'cerchio' || q.t === 'ellisse') && visibile(q)) {
      const rx = q.t === 'cerchio' ? q.r : q.rx;
      const ry = q.t === 'cerchio' ? q.r : q.ry;
      const giro = (j) => ({ x: q.c.x + rx * Math.cos((j * Math.PI) / 32), y: q.c.y + ry * Math.sin((j * Math.PI) / 32) });
      for (let j = 0; j < 64; j++) add(giro(j), giro(j + 1));
    } else if (q.t === 'path' && visibile(q)) {
      for (const [da, a] of segmentiTracciato(q.d)) add(da, a);
    }
  });
  return out;
}
// Il segmento entra nel rettangolo? (ritaglio di Liang e Barsky)
function entra(r, da, a) {
  let t0 = 0;
  let t1 = 1;
  const dx = a.x - da.x;
  const dy = a.y - da.y;
  for (const [pp, qq] of [[-dx, da.x - r.x0], [dx, r.x1 - da.x], [-dy, da.y - r.y0], [dy, r.y1 - da.y]]) {
    if (pp === 0) { if (qq < 0) return false; continue; }
    const t = qq / pp;
    if (pp < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return true;
}

// La scritta di un testo in una lingua: il testo letterale più la parola del
// dizionario, nell'ordine in cui la figura le scrive.
const scrittaDi = (DICT) => (q, lang = 'it') => [q.testo, q.chiave ? DICT[lang][q.chiave] : ''].filter(Boolean).join(' ').trim();

// Il riquadro stimato di una scritta, con « alto » volte il corpo sopra e
// sotto il centro.
function riquadro(q, t, alto) {
  const c = q.corpo ?? 12;
  const w = t.length * c * 0.55;
  const x0 = q.ancora === 'fine' ? q.p.x - w : q.ancora === 'inizio' ? q.p.x : q.p.x - w / 2;
  return { x0, x1: x0 + w, y0: q.p.y - c * alto, y1: q.p.y + c * alto };
}

// Due scritte della stessa figura che si sovrappongono, in una lingua.
function scritteSovrapposte(nomi, prims, scritta) {
  const guai = [];
  for (const nome of nomi) {
    const scritte = prims(nome).filter((q) => q.t === 'testo' && scritta(q).length);
    for (const lang of LINGUE) {
      const box = scritte.map((q) => ({ t: scritta(q, lang), ...riquadro(q, scritta(q, lang), 0.45) }));
      for (let i = 0; i < box.length; i++) {
        for (let j = i + 1; j < box.length; j++) {
          const a = box[i];
          const b = box[j];
          if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) guai.push(`${nome} (${lang}): « ${a.t} » e « ${b.t} »`);
        }
      }
    }
  }
  return guai;
}

// Una scritta che tocca un contorno disegnato, con un'unità d'aria oltre il
// mezzo spessore del tratto. Basta la prima lingua in cui succede.
function scritteSuiContorni(nomi, prims, scritta) {
  const guai = [];
  for (const nome of nomi) {
    const p = prims(nome);
    const bordi = contorni(p);
    for (const q of p.filter((x) => x.t === 'testo' && scritta(x))) {
      for (const lang of LINGUE) {
        const t = scritta(q, lang);
        const r = riquadro(q, t, 0.38);
        const m = (s) => s.sp / 2 + 1;
        const b = bordi.find((s) => entra({ x0: r.x0 - m(s), x1: r.x1 + m(s), y0: r.y0 - m(s), y1: r.y1 + m(s) }, s.da, s.a));
        if (b) { guai.push(`${nome} (${lang}): « ${t} » tocca un contorno (${b.cosa})`); break; }
      }
    }
  }
  return guai;
}

// Una scritta posata su un colore pieno: nel tema scuro le scritte diventano
// chiare e i colori pieni anche, e non si leggerebbe. Sui riempimenti chiari
// (pieno, pienoVerde, …) e sullo sfondo invece si legge in entrambi i temi.
function scritteSuPieni(nomi, prims, scritta) {
  const PIENI = new Set(['blu', 'verde', 'rosso', 'ocra', 'viola', 'arancio', 'celeste', 'rosa', 'grigio', 'giallo', 'base', 'tenue']);
  const dentroPoligono = (pt, punti) => {
    let dentro = false;
    for (let i = 0, j = punti.length - 1; i < punti.length; j = i++) {
      const a = punti[i];
      const b = punti[j];
      if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) dentro = !dentro;
    }
    return dentro;
  };
  const guai = [];
  for (const nome of nomi) {
    const p = prims(nome);
    p.forEach((q, i) => {
      if (q.t !== 'testo' || !scritta(q)) return;
      for (const s of p.slice(0, i)) {
        if (!PIENI.has(s.riempi)) continue;
        let sotto = false;
        if (s.t === 'poly' && s.chiusa !== false && s.punti.length >= 3) sotto = dentroPoligono(q.p, s.punti);
        else if (s.t === 'cerchio') sotto = Math.hypot(q.p.x - s.c.x, q.p.y - s.c.y) < s.r;
        else if (s.t === 'ellisse') sotto = ((q.p.x - s.c.x) / s.rx) ** 2 + ((q.p.y - s.c.y) / s.ry) ** 2 < 1;
        if (sotto) { guai.push(`${nome}: « ${scritta(q)} » su ${s.riempi}`); break; }
      }
    });
  }
  return guai;
}

// I numeri scritti in una lingua, nell'ordine: le migliaia con lo spazio
// (it, fr, de) o con la virgola (en), i decimali con la virgola (it, fr) o con
// il punto (de, en), il meno tipografico davanti a un numero negativo.
function numeriIn(testo, lang) {
  let t = testo;
  if (lang === 'en') t = t.replace(/(\d),(?=\d{3}\b)/g, '$1');
  else t = t.replace(/(\d) (?=\d{3}\b)/g, '$1');
  if (lang === 'it' || lang === 'fr') {
    if (/\d\.\d/.test(t)) throw new Error(`« ${testo} » (${lang}) scrive un decimale con il punto`);
    t = t.replace(/(\d),(\d)/g, '$1.$2');
  } else if (/\d,\d/.test(t)) throw new Error(`« ${testo} » (${lang}) scrive un decimale con la virgola`);
  return (t.match(/−?\d+(?:\.\d+)?/g) ?? []).map((n) => Number(n.replace('−', '-')));
}

module.exports = { LINGUE, COLORI_PIENI, puntiArco, segmentiTracciato, contorni, entra, scrittaDi, riquadro, scritteSovrapposte, scritteSuiContorni, scritteSuPieni, numeriIn };
