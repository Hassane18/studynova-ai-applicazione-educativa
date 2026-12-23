// Test delle figure di geometria. Si eseguono dopo la compilazione in
// .math-build (vedi npm run test:math).
//
// Il test che vale di più è quello del riquadro: una figura si disegna a
// coordinate, e l'errore tipico è un'etichetta che finisce fuori dal bordo o un
// vertice che sborda. A occhio non si vede finché non lo si guarda sul telefono
// giusto; qui si vede subito, per tutte le figure insieme.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build');
const F = require(path.join(dir, 'geometry', 'figure.js'));
require(path.join(dir, 'geometry', 'figureCatalogo.js'));
require(path.join(dir, 'geometry', 'figureSolidi.js'));
require(path.join(dir, 'geometry', 'figureEsercizi.js'));
const SVG = require(path.join(dir, 'geometry', 'figureSvg.js'));
const { DICT } = require(path.join(dir, 'i18n', 'dict.js'));

const NOMI = F.nomiFigure();
const traduci = (chiave) => DICT.it[chiave] ?? '';

// Larghezza stimata di un testo: basta per sapere se sborda di molto.
function largoTesto(testo, corpo) {
  return testo.length * corpo * 0.55;
}

// Il rettangolo che contiene davvero tutta la figura, etichette comprese.
function riquadro(prims) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  const tieni = (x, y) => {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  };
  for (const p of prims) {
    switch (p.t) {
      case 'poly':
        for (const q of p.punti) tieni(q.x, q.y);
        break;
      case 'linea':
        tieni(p.da.x, p.da.y);
        tieni(p.a.x, p.a.y);
        break;
      case 'cerchio':
        tieni(p.c.x - p.r, p.c.y - p.r);
        tieni(p.c.x + p.r, p.c.y + p.r);
        break;
      case 'ellisse':
        tieni(p.c.x - p.rx, p.c.y - p.ry);
        tieni(p.c.x + p.rx, p.c.y + p.ry);
        break;
      case 'path': {
        // Il tracciato va letto comando per comando: in « A rx ry rot f s x y »
        // solo gli ultimi due numeri sono un punto, gli altri sono raggi e
        // interruttori. Prendendoli tutti a coppie si inventerebbero punti che
        // non esistono, ed è esattamente l'errore che questo test deve evitare.
        // Un comando che questo lettore non conosce verrebbe misurato a caso:
        // i suoi numeri finirebbero attaccati al comando precedente e la
        // figura risulterebbe sbordare dove invece sta benissimo. Meglio
        // fermarsi e dirlo, che misurare male in silenzio.
        const ignoti = (p.d.match(/[A-Za-z]/g) ?? []).filter((c) => !'MLAZHVQC'.includes(c.toUpperCase()));
        assert.deepEqual([...new Set(ignoti)], [], "il tracciato usa comandi che il controllo non sa leggere");
        let cur = null;
        for (const [, cmd, resto] of p.d.matchAll(/([MLAZHVQC])([^MLAZHVQC]*)/gi)) {
          const nums = (resto.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
          const c = cmd.toUpperCase();
          if (c === 'H' && nums.length >= 1 && cur) {
            // Riga orizzontale: cambia solo la x.
            for (const x of nums) tieni(x, cur.y);
            cur = { x: nums[nums.length - 1], y: cur.y };
          } else if (c === 'V' && nums.length >= 1 && cur) {
            // Riga verticale: cambia solo la y.
            for (const y of nums) tieni(cur.x, y);
            cur = { x: cur.x, y: nums[nums.length - 1] };
          } else if ((c === 'Q' || c === 'C') && nums.length >= 4) {
            // Curva: i punti di controllo non sono sulla curva, ma la curva non
            // esce mai dal riquadro che li contiene, quindi va bene come
            // limite prudente. Vale per la quadratica (Q) e per la cubica (C),
            // con cui sono tracciati i segni musicali.
            for (let i = 0; i + 1 < nums.length; i += 2) tieni(nums[i], nums[i + 1]);
            cur = { x: nums[nums.length - 2], y: nums[nums.length - 1] };
          } else if ((c === 'M' || c === 'L') && nums.length >= 2) {
            for (let i = 0; i + 1 < nums.length; i += 2) tieni(nums[i], nums[i + 1]);
            cur = { x: nums[nums.length - 2], y: nums[nums.length - 1] };
          } else if (c === 'A' && nums.length >= 7) {
            const rx = nums[0];
            const ry = nums[1];
            const x = nums[nums.length - 2];
            const y = nums[nums.length - 1];
            tieni(x, y);
            if (cur && Math.abs(rx - ry) < 0.001 && nums[2] === 0) {
              // Un arco di cerchio: dai due bandierine (arco grande, verso) si
              // ricostruisce il centro come dice la norma SVG e si seguono i
              // punti veri dell'arco. La stima qui sotto non sa da che parte si
              // gonfia, e una mezza Terra disegnata come cupola sembrava
              // sbordare in basso del suo raggio intero. Un arco vero sta
              // sempre dentro quella stima, quindi questo conto è solo più
              // preciso, mai più indulgente.
              for (const q of puntiArco(cur, { x, y }, rx, nums[3], nums[4])) tieni(q.x, q.y);
              cur = { x, y };
              continue;
            }
            // L'arco si gonfia oltre la corda, ma solo della freccia (la
            // « pancia »), che dalla corda e dal raggio si calcola esatta.
            if (cur) {
              // Quanto l'arco si allontana dalla corda. Per un arco di ellisse
              // schiacciata (la base di un cilindro) la pancia è il raggio
              // corto, non quello lungo: usarlo al posto suo farebbe credere
              // che la figura sbordi quando invece sta benissimo.
              // Per un arco di cerchio la pancia si calcola esatta dalla corda;
              // per un'ellisse schiacciata (la base di un cilindro) si prende il
              // raggio corto, che è il massimo di cui può allontanarsi.
              let pancia;
              if (Math.abs(rx - ry) < 0.001) {
                const corda = Math.hypot(x - cur.x, y - cur.y);
                const mezza = Math.min(corda / 2, rx);
                pancia = rx - Math.sqrt(Math.max(0, rx * rx - mezza * mezza));
              } else {
                pancia = Math.min(rx, ry);
              }
              // La pancia sporge perpendicolarmente alla corda, non in tutte
              // le direzioni: per una corda orizzontale l'arco sale o scende,
              // ma non si allarga ai lati.
              const dx = x - cur.x;
              const dy = y - cur.y;
              const lung = Math.hypot(dx, dy) || 1;
              const px = (-dy / lung) * pancia;
              const py = (dx / lung) * pancia;
              for (const s of [1, -1]) {
                tieni(cur.x + s * px, cur.y + s * py);
                tieni(x + s * px, y + s * py);
                tieni((cur.x + x) / 2 + s * px, (cur.y + y) / 2 + s * py);
              }
            }
            cur = { x, y };
          }
        }
        break;
      }
      case 'testo': {
        const corpo = p.corpo ?? 12;
        const testo = p.chiave ? `${p.testo} ${traduci(p.chiave)}`.trim() : p.testo;
        const w = largoTesto(testo, corpo);
        const a = p.ancora ?? 'mezzo';
        const sx = a === 'inizio' ? p.p.x : a === 'fine' ? p.p.x - w : p.p.x - w / 2;
        tieni(sx, p.p.y - corpo * 0.7);
        tieni(sx + w, p.p.y + corpo * 0.7);
        break;
      }
      default:
        break;
    }
  }
  return { x0, y0, x1, y1 };
}

// I punti di un arco di cerchio « A r r 0 grande verso x y », dal punto
// corrente « da » ad « a », come li costruisce la norma SVG (appendice F.6.5):
// prima il centro, poi l'angolo di partenza e quanto gira, nel verso chiesto.
function puntiArco(da, a, raggio, grande, verso) {
  const x1 = (da.x - a.x) / 2;
  const y1 = (da.y - a.y) / 2;
  const d2 = x1 * x1 + y1 * y1;
  if (d2 === 0) return [];
  // Un raggio troppo corto per la corda viene allungato quanto basta.
  const r = Math.max(raggio, Math.sqrt(d2));
  const k = Math.sqrt(Math.max(0, (r * r - d2) / d2)) * (grande === verso ? -1 : 1);
  const cx1 = k * y1;
  const cy1 = -k * x1;
  const cx = cx1 + (da.x + a.x) / 2;
  const cy = cy1 + (da.y + a.y) / 2;
  const a1 = Math.atan2(y1 - cy1, x1 - cx1);
  const a2 = Math.atan2(-y1 - cy1, -x1 - cx1);
  let giro = a2 - a1;
  if (verso === 0 && giro > 0) giro -= 2 * Math.PI;
  if (verso === 1 && giro < 0) giro += 2 * Math.PI;
  const punti = [];
  for (let i = 0; i <= 64; i++) {
    const t = a1 + (giro * i) / 64;
    punti.push({ x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) });
  }
  return punti;
}

test('il catalogo non è vuoto e i nomi sono in ordine', () => {
  assert.ok(NOMI.length >= 10, `solo ${NOMI.length} figure`);
  assert.deepEqual(NOMI, [...NOMI].sort());
});

test('ogni figura ha un riquadro di dimensioni ragionevoli', () => {
  for (const nome of NOMI) {
    const fig = F.figura(nome);
    assert.ok(fig, nome);
    assert.ok(fig.w >= 120 && fig.w <= 500, `${nome}: larghezza ${fig.w}`);
    assert.ok(fig.h >= 80 && fig.h <= 400, `${nome}: altezza ${fig.h}`);
    assert.ok(fig.prims.length > 0, `${nome} non disegna niente`);
    // Una figura troppo stretta o troppo larga sta male su un telefono.
    const rapporto = fig.w / fig.h;
    assert.ok(rapporto >= 0.8 && rapporto <= 3.2, `${nome}: proporzione ${rapporto.toFixed(2)}`);
  }
});

test('espandi lascia solo primitive che i disegnatori sanno disegnare', () => {
  const ammesse = new Set(['poly', 'linea', 'cerchio', 'ellisse', 'path', 'testo']);
  for (const nome of NOMI) {
    for (const p of F.espandi(F.figura(nome).prims)) {
      assert.ok(ammesse.has(p.t), `${nome}: primitiva ${p.t} non espansa`);
    }
  }
});

test('niente esce dal riquadro della figura', () => {
  const fuori = [];
  for (const nome of NOMI) {
    const fig = F.figura(nome);
    const r = riquadro(F.espandi(fig.prims));
    const margine = 2; // un paio di pixel di tolleranza
    if (r.x0 < -margine) fuori.push(`${nome}: sborda a sinistra di ${Math.round(-r.x0)}px`);
    if (r.y0 < -margine) fuori.push(`${nome}: sborda in alto di ${Math.round(-r.y0)}px`);
    if (r.x1 > fig.w + margine) fuori.push(`${nome}: sborda a destra di ${Math.round(r.x1 - fig.w)}px`);
    if (r.y1 > fig.h + margine) fuori.push(`${nome}: sborda in basso di ${Math.round(r.y1 - fig.h)}px`);
  }
  assert.deepEqual(fuori, [], 'figure che escono dal riquadro:\n' + fuori.join('\n'));
});

test('le proporzioni del triangolo di Pitagora sono vere', () => {
  // Nel disegno i cateti devono stare come 3 sta a 4, e l'ipotenusa come 5.
  const fig = F.figura('pitagora-345');
  const tri = fig.prims.find((p) => p.t === 'poly' && p.punti.length === 3);
  assert.ok(tri, 'manca il triangolo');
  const [A, C, B] = tri.punti;
  const cateto1 = Math.hypot(A.x - C.x, A.y - C.y);
  const cateto2 = Math.hypot(B.x - C.x, B.y - C.y);
  const ipotenusa = Math.hypot(A.x - B.x, A.y - B.y);
  assert.ok(Math.abs(cateto2 / cateto1 - 4 / 3) < 0.01, `rapporto dei cateti ${(cateto2 / cateto1).toFixed(3)}`);
  assert.ok(Math.abs(ipotenusa / cateto1 - 5 / 3) < 0.01, `rapporto dell'ipotenusa ${(ipotenusa / cateto1).toFixed(3)}`);
  // E l'angolo in C è davvero retto.
  const scalare = (A.x - C.x) * (B.x - C.x) + (A.y - C.y) * (B.y - C.y);
  assert.equal(Math.round(scalare), 0, 'l’angolo retto non è retto');
});

test('il triangolo 8-15-17 ha le proporzioni giuste', () => {
  const fig = F.figura('pitagora-8-15-17');
  const tri = fig.prims.find((p) => p.t === 'poly' && p.punti.length === 3);
  const [A, C, B] = tri.punti;
  const c1 = Math.hypot(A.x - C.x, A.y - C.y);
  const c2 = Math.hypot(B.x - C.x, B.y - C.y);
  const ip = Math.hypot(A.x - B.x, A.y - B.y);
  assert.ok(Math.abs(c2 / c1 - 15 / 8) < 0.01, `rapporto ${(c2 / c1).toFixed(3)}`);
  assert.ok(Math.abs(ip / c1 - 17 / 8) < 0.01, `ipotenusa ${(ip / c1).toFixed(3)}`);
});

test('il triangolo rettangolo isoscele ha davvero i cateti uguali', () => {
  const fig = F.figura('triangolo-rettangolo-isoscele');
  const tri = fig.prims.find((p) => p.t === 'poly' && p.punti.length === 3);
  const [A, C, B] = tri.punti;
  const c1 = Math.hypot(A.x - C.x, A.y - C.y);
  const c2 = Math.hypot(B.x - C.x, B.y - C.y);
  assert.ok(Math.abs(c1 - c2) < 0.5, `cateti ${c1} e ${c2}`);
});

test('il rombo ha i quattro lati uguali e le diagonali perpendicolari', () => {
  const fig = F.figura('rombo-diagonali');
  const q = fig.prims.find((p) => p.t === 'poly' && p.punti.length === 4);
  const [A, B, C, D] = q.punti;
  const lati = [
    Math.hypot(A.x - B.x, A.y - B.y),
    Math.hypot(B.x - C.x, B.y - C.y),
    Math.hypot(C.x - D.x, C.y - D.y),
    Math.hypot(D.x - A.x, D.y - A.y),
  ];
  for (const l of lati) assert.ok(Math.abs(l - lati[0]) < 0.5, `lati diversi: ${lati.join(', ')}`);
  const d1 = { x: C.x - A.x, y: C.y - A.y };
  const d2 = { x: D.x - B.x, y: D.y - B.y };
  assert.equal(Math.round(d1.x * d2.x + d1.y * d2.y), 0, 'le diagonali non sono perpendicolari');
});

test('il parallelogramma ha i lati opposti paralleli e uguali', () => {
  const fig = F.figura('parallelogramma');
  const q = fig.prims.find((p) => p.t === 'poly' && p.punti.length === 4);
  const [A, B, C, D] = q.punti;
  // AB deve essere lo stesso vettore di DC.
  assert.equal(Math.round(B.x - A.x), Math.round(C.x - D.x));
  assert.equal(Math.round(B.y - A.y), Math.round(C.y - D.y));
});

test('il quadrato ha i quattro lati uguali e gli angoli retti', () => {
  const fig = F.figura('quadrato-area');
  const q = fig.prims.find((p) => p.t === 'poly' && p.punti.length === 4);
  const [A, B, C, D] = q.punti;
  const lati = [
    Math.hypot(A.x - B.x, A.y - B.y),
    Math.hypot(B.x - C.x, B.y - C.y),
    Math.hypot(C.x - D.x, C.y - D.y),
    Math.hypot(D.x - A.x, D.y - A.y),
  ];
  for (const l of lati) assert.ok(Math.abs(l - lati[0]) < 0.5, `lati ${lati.join(', ')}`);
  const scalare = (B.x - A.x) * (D.x - A.x) + (B.y - A.y) * (D.y - A.y);
  assert.equal(Math.round(scalare), 0);
});

test('il segnaposto nel testo si riconosce e si toglie', () => {
  assert.equal(F.nomeFiguraDiRiga('[fig:pitagora]'), 'pitagora');
  assert.equal(F.nomeFiguraDiRiga('  [fig:cerchio]  '), 'cerchio');
  assert.equal(F.nomeFiguraDiRiga('[FIG:Cerchio]'), 'cerchio');
  // Una riga che contiene anche del testo non è un disegno: resta una frase.
  assert.equal(F.nomeFiguraDiRiga('guarda [fig:cerchio] qui'), null);
  assert.equal(F.nomeFiguraDiRiga('una riga normale'), null);
  assert.ok(F.haFigure('prima\n[fig:cubo]\ndopo'));
  assert.ok(!F.haFigure('nessun disegno qui'));
  assert.equal(F.senzaFigure('prima\n[fig:cubo]\ndopo'), 'prima\ndopo');
  assert.equal(F.senzaFigure('solo testo'), 'solo testo');
});

test('ogni figura nominata esiste davvero', () => {
  assert.equal(F.figura('questa-non-esiste'), null);
  for (const nome of NOMI) assert.ok(F.figura(nome), nome);
});

test('il disegno per la carta è SVG valido e non ha buchi', () => {
  for (const nome of NOMI) {
    const svg = SVG.figuraSvg(nome, traduci);
    assert.ok(svg.startsWith('<svg'), `${nome} non comincia con <svg`);
    assert.ok(svg.endsWith('</svg>'), `${nome} non finisce con </svg>`);
    assert.ok(!svg.includes('undefined'), `${nome} contiene « undefined »`);
    assert.ok(!svg.includes('NaN'), `${nome} contiene « NaN »`);
    // Un disegno vuoto vorrebbe dire che non si vede niente.
    assert.ok(svg.length > 200, `${nome} è troppo corto: ${svg.length} caratteri`);
    // E deve restare leggero: queste finiscono dentro un PDF.
    assert.ok(svg.length < 12000, `${nome} è troppo pesante: ${svg.length} caratteri`);
  }
  assert.equal(SVG.figuraSvg('questa-non-esiste'), '');
});

test('le etichette tradotte finiscono davvero nel disegno', () => {
  const svg = SVG.figuraSvg('pitagora', traduci);
  assert.ok(svg.includes('(cateto)'), 'manca la parola cateto');
  assert.ok(svg.includes('(ipotenusa)'), 'manca la parola ipotenusa');
  assert.ok(svg.includes('90°'), 'manca l’angolo retto');
  // Senza traduttore restano le lettere, non una parola a caso.
  const senza = SVG.figuraSvg('pitagora');
  assert.ok(!senza.includes('(cateto)'));
  assert.ok(senza.includes('>a<') || senza.includes('>a </'), 'la lettera a deve restare');
});

// ---------------------------------------------------------------------------
// Il tema scuro
// ---------------------------------------------------------------------------

// Il bianco fisso (« chiaro ») resta bianco anche di notte, mentre 'base' e
// 'tenue' diventano chiari: una scritta o una riga di quei colori sopra una
// cosa bianca sparisce. È successo a 237 elementi in 26 figure (le H degli
// atomi di idrogeno, i numeri e le tacche dei quadranti, la fiamma dei
// pittogrammi, le righe dei cubi): ora sopra il bianco si scrive in
// 'inchiostro' o 'inchiostroTenue', che nel tema chiaro hanno gli stessi colori.
const espanse = (nome) => F.espandi(F.figura(nome).prims);
const dentroPoligono = (pt, pp) => {
  let a = false;
  for (let i = 0, j = pp.length - 1; i < pp.length; j = i++) {
    const p = pp[i];
    const q = pp[j];
    if ((p.y > pt.y) !== (q.y > pt.y) && pt.x < ((q.x - p.x) * (pt.y - p.y)) / (q.y - p.y) + p.x) a = !a;
  }
  return a;
};
const copre = (s, pt) => (s.t === 'cerchio' ? Math.hypot(pt.x - s.c.x, pt.y - s.c.y) < s.r - 0.5
  : s.t === 'ellisse' ? ((pt.x - s.c.x) / s.rx) ** 2 + ((pt.y - s.c.y) / s.ry) ** 2 < 0.95
    : s.t === 'poly' && s.chiusa !== false && s.punti.length >= 3 ? dentroPoligono(pt, s.punti) : false);
// Il punto che rappresenta un elemento: il centro di una scritta o di un
// cerchio, la metà di una riga, il baricentro dei vertici di un poligono.
const puntoDi = (q) => {
  if (q.t === 'testo') return q.p;
  if (q.t === 'linea') return { x: (q.da.x + q.a.x) / 2, y: (q.da.y + q.a.y) / 2 };
  if (q.t === 'cerchio' || q.t === 'ellisse') return q.c;
  if (q.t === 'poly') return { x: q.punti.reduce((s, p) => s + p.x, 0) / q.punti.length, y: q.punti.reduce((s, p) => s + p.y, 0) / q.punti.length };
  if (q.t === 'path') { const n = (q.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); return { x: n[0], y: n[1] }; }
  return null;
};
const siSchiarisce = (t) => !t || t === 'base' || t === 'tenue';

test('nel tema scuro niente sparisce sul bianco fisso, in nessuna figura', () => {
  const guai = [];
  let controllati = 0;
  for (const nome of NOMI) {
    const p = espanse(nome);
    p.forEach((q, i) => {
      // Il colore che conta: per una scritta o una riga il suo, per una forma
      // piena il riempimento, per una forma vuota il bordo. Un'altra forma
      // bianca sopra il bianco non fa danni.
      let colore;
      if (q.t === 'testo') { if (!((q.testo && q.testo.length) || q.chiave)) return; colore = q.tinta; }
      else if (q.t === 'linea') colore = q.tinta;
      else if (q.riempi === 'chiaro') return;
      else colore = q.riempi ?? q.bordo;
      if (!siSchiarisce(colore)) return;
      const pt = puntoDi(q);
      if (!pt) return;
      controllati++;
      for (let j = i - 1; j >= 0; j--) {
        const s = p[j];
        if (!s.riempi || !copre(s, pt)) continue;
        if (s.riempi === 'chiaro') guai.push(`${nome}: ${q.t}${q.testo ? ` « ${q.testo} »` : ''}${q.chiave ? ` {${q.chiave}}` : ''} sopra il bianco`);
        break;
      }
    });
  }
  assert.ok(controllati > 3000, `troppo pochi elementi controllati: ${controllati}`);
  assert.deepEqual(guai, [], 'elementi che spariscono nel tema scuro');
});

// Un rettangolo bianco senza bordo serve a coprire un filo dietro un simbolo:
// nel tema chiaro non si vede, nel tema scuro diventava una macchia bianca.
// Una gomma prende il colore dello sfondo.
test('le gomme che coprono i fili hanno il colore dello sfondo, non il bianco', () => {
  const guai = [];
  for (const nome of NOMI) {
    for (const q of espanse(nome)) {
      if (q.t === 'poly' && q.riempi === 'chiaro' && (q.bordo === 'chiaro' || q.spessore === 0)) guai.push(nome);
    }
  }
  assert.deepEqual([...new Set(guai)], [], 'gomme bianche');
});

// I due inchiostri sono il testo e il grigio del tema chiaro, scritti in
// Figura.tsx perché i file .tsx non passano dalla prova; qui si confrontano
// con theme.tsx, così un cambio di colore del tema non li lascia indietro. E
// nella scheda stampata i tre ruoli hanno i colori di 'chiaro', 'base' e
// 'tenue': la carta è sempre bianca.
test('gli inchiostri fissi sono i colori del tema chiaro, e la scheda stampata non cambia', () => {
  const fs = require('node:fs');
  const radice = path.join(__dirname, '..');
  const tema = fs.readFileSync(path.join(radice, 'src/lib/theme.tsx'), 'utf8');
  const chiaro = tema.slice(tema.indexOf('const LIGHT'), tema.indexOf('const DARK'));
  const valore = (testo, chiave) => (testo.match(new RegExp(`\\b${chiave}: '(#[0-9A-Fa-f]{6})'`)) || [])[1];
  const figura = fs.readFileSync(path.join(radice, 'src/components/geometry/Figura.tsx'), 'utf8');
  assert.equal((figura.match(/const INCHIOSTRO = '(#[0-9A-Fa-f]{6})'/) || [])[1], valore(chiaro, 'text'));
  assert.equal((figura.match(/const INCHIOSTRO_TENUE = '(#[0-9A-Fa-f]{6})'/) || [])[1], valore(chiaro, 'muted'));
  assert.ok(figura.includes("if (tinta === 'sfondo') return C.card;"), 'lo sfondo segue il riquadro della figura');
  assert.equal(valore(chiaro, 'card'), '#FFFFFF', 'nel tema chiaro lo sfondo del riquadro è bianco come il bianco fisso');
  const svg = fs.readFileSync(path.join(radice, 'src/lib/geometry/figureSvg.ts'), 'utf8');
  assert.equal(valore(svg, 'sfondo'), valore(svg, 'chiaro'));
  assert.equal(valore(svg, 'inchiostro'), valore(svg, 'base'));
  assert.equal(valore(svg, 'inchiostroTenue'), valore(svg, 'tenue'));
});
