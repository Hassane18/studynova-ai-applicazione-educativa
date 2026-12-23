// Test della geometria: calcoli, costruzioni, lavagna e disegno. Si eseguono dopo la compilazione in .math-build.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const dir = path.join(__dirname, '..', '.math-build', 'geometry');
const V = require(path.join(dir, 'vec.js'));
const S = require(path.join(dir, 'scene.js'));
const C = require(path.join(dir, 'constructions.js'));
const X = require(path.join(dir, 'svg.js'));

const near = (actual, expected, eps = 1e-6) => assert.ok(Math.abs(actual - expected) < eps, `${actual} ≠ ${expected}`);
const nearPt = (a, b, eps = 1e-6) => {
  near(a.x, b.x, eps);
  near(a.y, b.y, eps);
};
const onLine = (q, l) => near(V.cross(l.d, V.sub(q, l.p)) / V.norm(l.d), 0);

// ---------- Calcoli ----------
test('angoli: retto, piatto', () => {
  near(V.angleAt(V.pt(1, 0), V.pt(0, 0), V.pt(0, 1)), 90);
  near(V.angleAt(V.pt(1, 0), V.pt(0, 0), V.pt(-1, 0)), 180);
  assert.throws(() => V.angleAt(V.pt(0, 0), V.pt(0, 0), V.pt(1, 0)));
});

test('punto d’incontro di due rette, e rette parallele', () => {
  const r1 = V.lineThrough(V.pt(0, 0), V.pt(1, 1));
  const r2 = V.lineThrough(V.pt(0, 2), V.pt(2, 0));
  nearPt(V.intersectLines(r1, r2), V.pt(1, 1));
  assert.equal(V.intersectLines(V.lineThrough(V.pt(0, 0), V.pt(1, 0)), V.lineThrough(V.pt(0, 1), V.pt(1, 1))), null);
});

test('asse di un segmento: passa per il punto medio ed è perpendicolare', () => {
  const l = V.perpendicularBisector(V.pt(0, 0), V.pt(4, 0));
  nearPt(l.p, V.pt(2, 0));
  onLine(V.pt(2, 5), l);
  assert.ok(Math.abs(V.cross(l.d, V.sub(V.pt(3, 0), l.p))) > 1, 'il punto (3,0) non sta sull’asse');
});

test('bisettrice: divide l’angolo in due parti uguali', () => {
  const A = V.pt(3, 0);
  const B = V.pt(0, 0);
  const Cc = V.pt(0, 3);
  const b = V.angleBisector(A, B, Cc);
  const F = V.add(B, b.d);
  near(V.angleAt(A, B, F), 45);
  near(V.angleAt(F, B, Cc), 45);
});

test('circocentro, incentro, baricentro su un triangolo rettangolo 3-4-5', () => {
  const A = V.pt(0, 0);
  const B = V.pt(4, 0);
  const Cc = V.pt(0, 3);
  nearPt(V.circumcenter(A, B, Cc), V.pt(2, 1.5));
  nearPt(V.incenter(A, B, Cc), V.pt(1, 1));
  nearPt(V.centroid(A, B, Cc), V.pt(4 / 3, 1));
  const info = V.triangleInfo(A, B, Cc);
  near(info.inradius, 1);
  near(info.circumradius, 2.5);
  near(info.area, 6);
  near(info.perimeter, 12);
});

test('ortocentro: coincide con il vertice dell’angolo retto', () => {
  nearPt(V.orthocenter(V.pt(0, 0), V.pt(4, 0), V.pt(0, 3)), V.pt(0, 0));
});

test('relazione di Eulero: H = A + B + C − 2·O su un triangolo qualsiasi', () => {
  const A = V.pt(0, 0);
  const B = V.pt(5, 0);
  const Cc = V.pt(1, 4);
  const O = V.circumcenter(A, B, Cc);
  const H = V.orthocenter(A, B, Cc);
  nearPt(H, V.sub(V.add(V.add(A, B), Cc), V.scale(O, 2)));
  // L’altezza da A è perpendicolare al lato BC.
  near(V.dot(V.sub(H, A), V.sub(Cc, B)), 0);
});

test('classificazione dei triangoli', () => {
  const scalenoRett = V.triangleInfo(V.pt(0, 0), V.pt(4, 0), V.pt(0, 3));
  assert.equal(scalenoRett.sizeKind, 'scaleno');
  assert.equal(scalenoRett.angleKind, 'rettangolo');

  const equil = V.triangleInfo(V.pt(0, 0), V.pt(2, 0), V.pt(1, Math.sqrt(3)));
  assert.equal(equil.sizeKind, 'equilatero');
  assert.equal(equil.angleKind, 'acutangolo');

  const iso = V.triangleInfo(V.pt(0, 0), V.pt(2, 0), V.pt(1, 2));
  assert.equal(iso.sizeKind, 'isoscele');

  const ott = V.triangleInfo(V.pt(0, 0), V.pt(4, 0), V.pt(1, 1));
  assert.equal(ott.angleKind, 'ottusangolo');

  assert.throws(() => V.triangleInfo(V.pt(0, 0), V.pt(1, 1), V.pt(2, 2)), /geo\.err\.collinear/);
});

test('area e perimetro di un quadrato di lato 2', () => {
  const sq = [V.pt(0, 0), V.pt(2, 0), V.pt(2, 2), V.pt(0, 2)];
  near(V.polygonArea(sq), 4);
  near(V.polygonPerimeter(sq), 8);
});

test('cerchi e rette: punti di intersezione', () => {
  const two = V.circleCircle(V.pt(0, 0), 1, V.pt(1, 0), 1);
  assert.equal(two.length, 2);
  near(two[0].x, 0.5);
  near(Math.abs(two[0].y), Math.sqrt(3) / 2);
  assert.equal(V.circleCircle(V.pt(0, 0), 1, V.pt(5, 0), 1).length, 0);

  const cut = V.circleLine(V.pt(0, 0), 5, V.lineThrough(V.pt(0, 3), V.pt(1, 3)));
  assert.equal(cut.length, 2);
  const xs = cut.map((q) => Math.round(q.x * 1e6) / 1e6).sort((a, b) => a - b);
  assert.deepEqual(xs, [-4, 4]);
  assert.equal(V.circleLine(V.pt(0, 0), 1, V.lineThrough(V.pt(0, 3), V.pt(1, 3))).length, 0);
});

test('trasformazioni: traslazione, rotazione, simmetria, omotetia', () => {
  nearPt(V.translatePt(V.pt(1, 2), V.pt(3, -1)), V.pt(4, 1));
  nearPt(V.rotatePt(V.pt(1, 0), V.pt(0, 0), 90), V.pt(0, 1));
  nearPt(V.rotatePt(V.pt(2, 1), V.pt(2, 1), 45), V.pt(2, 1));
  nearPt(V.reflectPtLine(V.pt(2, 3), V.lineThrough(V.pt(0, 0), V.pt(1, 0))), V.pt(2, -3));
  nearPt(V.homothetyPt(V.pt(1, 1), V.pt(0, 0), 2), V.pt(2, 2));
  nearPt(V.homothetyPt(V.pt(1, 1), V.pt(0, 0), -1), V.pt(-1, -1));
});

test('linea tagliata nel rettangolo visibile', () => {
  const box = { xmin: -5, xmax: 5, ymin: -5, ymax: 5 };
  const seg = V.clipLine({ p: V.pt(0, 0), d: V.pt(1, 0) }, box);
  nearPt(seg[0], V.pt(-5, 0));
  nearPt(seg[1], V.pt(5, 0));
  assert.equal(V.clipLine({ p: V.pt(0, 10), d: V.pt(1, 0) }, box), null);
});

// ---------- Costruzioni ----------
test('mediatrice: passa per il punto medio ed è perpendicolare ad AB', () => {
  const A = V.pt(-2, 0);
  const B = V.pt(2, 0);
  const r = C.buildConstruction('mediatrice', { A, B, C: V.pt(0, 0), P: V.pt(0, 0) });
  const line = r.result.line;
  onLine(V.midpoint(A, B), line);
  near(V.dot(line.d, V.sub(B, A)), 0);
  assert.ok(r.stages.length >= 4);
});

test('bisettrice: costruita con il compasso, dimezza l’angolo', () => {
  const r = C.buildConstruction('bisettrice', { A: V.pt(3, 0), B: V.pt(0, 0), C: V.pt(0, 3), P: V.pt(0, 0) });
  const F = V.add(r.result.line.p, r.result.line.d);
  near(V.angleAt(V.pt(3, 0), V.pt(0, 0), F), 45, 1e-5);
  near(V.angleAt(F, V.pt(0, 0), V.pt(0, 3)), 45, 1e-5);
});

test('perpendicolare: passa per P ed è perpendicolare alla retta AB', () => {
  const A = V.pt(0, 0);
  const B = V.pt(4, 0);
  const P = V.pt(1, 2);
  const r = C.buildConstruction('perpendicolare', { A, B, C: V.pt(0, 0), P });
  onLine(P, r.result.line);
  near(V.dot(r.result.line.d, V.sub(B, A)), 0);
});

test('triangolo equilatero costruito con i cerchi', () => {
  const A = V.pt(0, 0);
  const B = V.pt(2, 0);
  const r = C.buildConstruction('equilatero', { A, B, C: V.pt(0, 0), P: V.pt(0, 0) });
  const [, , Cp] = r.result.pts;
  near(V.dist(A, Cp), 2);
  near(V.dist(B, Cp), 2);
  assert.ok(Cp.y > 0, 'il terzo vertice sta dalla parte scelta');
});

test('ogni costruzione ha i passaggi, e ogni passaggio ha un testo in tutte le lingue', () => {
  // Dal passaggio alle quattro lingue, un passo non porta più il testo ma la chiave
  // del dizionario: controllo che la chiave esista davvero, in ognuna delle lingue.
  const { DICT } = require(path.join(__dirname, '..', '.math-build', 'i18n', 'dict.js'));
  const lingue = Object.keys(DICT);
  for (const c of C.CONSTRUCTIONS) {
    const r = C.buildConstruction(c.kind, { A: V.pt(-2, 0), B: V.pt(3, 0), C: V.pt(0, 3), P: V.pt(1, 2) });
    assert.ok(r.stages.length >= 3, c.kind);
    for (const chiave of [c.titleKey, c.introKey, ...r.stages.map((st) => st.textKey)]) {
      for (const lang of lingue) {
        const testo = DICT[lang][chiave];
        assert.ok(typeof testo === 'string' && testo.length > 10, `${lang}: manca ${chiave}`);
      }
    }
  }
});

// ---------- Lavagna ----------
test('etichette dei punti: A, B, ..., Z, poi A1', () => {
  assert.equal(S.labelFor(0), 'A');
  assert.equal(S.labelFor(25), 'Z');
  assert.equal(S.labelFor(26), 'A1');
});

test('cancellare un punto cancella le figure che lo usano', () => {
  let s = S.emptyScene();
  const a = S.addPoint(s, V.pt(0, 0));
  s = a.scene;
  const b = S.addPoint(s, V.pt(3, 0));
  s = b.scene;
  s = S.addObject(s, { kind: 'segment', a: a.id, b: b.id });
  s = S.addObject(s, { kind: 'circle', c: a.id, through: b.id });
  assert.equal(s.objects.length, 2);
  s = S.deletePoint(s, a.id);
  assert.equal(s.objects.length, 0);
  assert.equal(Object.keys(s.points).length, 1);
});

test('muovere un punto aggiorna le misure delle figure collegate', () => {
  let s = S.emptyScene();
  const a = S.addPoint(s, V.pt(0, 0));
  s = a.scene;
  const b = S.addPoint(s, V.pt(3, 0));
  s = S.addObject(b.scene, { kind: 'segment', a: a.id, b: b.id });
  assert.deepEqual(S.sceneMeasurements(s), ['AB = 3 cm']);
  s = S.movePoint(s, b.id, V.pt(0, 4));
  assert.deepEqual(S.sceneMeasurements(s), ['AB = 4 cm']);
});

test('misure di angolo e cerchio', () => {
  let s = S.emptyScene();
  const a = S.addPoint(s, V.pt(1, 0));
  const v = S.addPoint(a.scene, V.pt(0, 0));
  const b = S.addPoint(v.scene, V.pt(0, 1));
  s = S.addObject(b.scene, { kind: 'angle', a: a.id, v: v.id, b: b.id });
  s = S.addObject(s, { kind: 'circle', c: v.id, through: a.id });
  // I punti sono A (1,0), B (0,0) = vertice, C (0,1).
  const misure = S.sceneMeasurements(s);
  assert.ok(misure.includes('Angolo ABC = 90°'), misure.join(' | '));
  assert.ok(misure.includes('Cerchio B: raggio 1 cm'), misure.join(' | '));
});

test('al tocco prima vince il punto, poi la figura', () => {
  let s = S.emptyScene();
  const a = S.addPoint(s, V.pt(0, 0));
  s = a.scene;
  const b = S.addPoint(s, V.pt(4, 0));
  s = S.addObject(b.scene, { kind: 'segment', a: a.id, b: b.id });
  assert.deepEqual(S.hitTest(s, V.pt(0.05, 0), 0.2), { kind: 'point', id: a.id });
  assert.deepEqual(S.hitTest(s, V.pt(2, 0.05), 0.2), { kind: 'object', id: s.objects[0].id });
  assert.equal(S.hitTest(s, V.pt(2, 3), 0.2), null);
});

test('le primitive dei punti sono spostabili e hanno l’id', () => {
  let s = S.emptyScene();
  s = S.addPoint(s, V.pt(1, 1)).scene;
  const prims = S.scenePrims(s);
  const points = prims.filter((p) => p.kind === 'point');
  assert.equal(points.length, 1);
  assert.equal(points[0].draggable, true);
  assert.ok(points[0].id);
});

// ---------- Disegno ----------
test('il disegno SVG contiene le primitive ed è protetto dall’HTML', () => {
  const svg = X.primsToSvg(
    [
      { kind: 'circle', c: V.pt(0, 0), r: 1 },
      { kind: 'segment', a: V.pt(-1, 0), b: V.pt(1, 0) },
      { kind: 'polygon', pts: [V.pt(0, 0), V.pt(1, 0), V.pt(0, 1)], fill: 'none' },
      { kind: 'point', p: V.pt(0, 0), label: '<A>' },
    ],
    560,
    420,
  );
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.includes('<circle'));
  assert.ok(svg.includes('<line'));
  assert.ok(svg.includes('<polygon'));
  assert.ok(svg.includes('&lt;A&gt;'));
});
