// Le schermate della geometria: lavagna, costruzioni, centri del triangolo, trasformazioni.
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { exportHtmlAsPdf } from '../../lib/export';
import { fill, useT, type Translate } from '../../lib/i18n';
import { buildConstruction, CONSTRUCTIONS, type Base, type ConstructionKind } from '../../lib/geometry/constructions';
import { COLORS, type Prim } from '../../lib/geometry/prims';
import {
  addObject,
  addPoint,
  deleteObject,
  deletePoint,
  emptyScene,
  hitTest,
  movePoint,
  sceneMeasurements,
  scenePrims,
  type Scene,
} from '../../lib/geometry/scene';
import { geometryHtml, primsToSvg } from '../../lib/geometry/svg';
import * as V from '../../lib/geometry/vec';
import { fmt } from '../../lib/math/numbers';
import { Btn, Card, Chips, ErrorText, Muted } from '../ui';
import { GeoCanvas } from './GeoCanvas';
import { makeStyles } from '../../lib/theme';

const BLUE = '#2563EB';

// Pulsanti multipli (ognuno si accende o si spegne).
function Toggles({ options, on, onToggle }: { options: { key: string; label: string }[]; on: Set<string>; onToggle: (k: string) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {options.map((o) => {
        const active = on.has(o.key);
        return (
          <Pressable
            key={o.key}
            onPress={() => onToggle(o.key)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            style={({ pressed }) => [styles.toggle, active && styles.toggleOn, pressed && styles.pressed]}
          >
            <Text style={[styles.toggleText, active && styles.toggleTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Un valore modificabile con + e −.
function Stepper({ label, value, step, onChange }: { label: string; value: number; step: number; onChange: (v: number) => void }) {
  const styles = useStyles();
  const r2 = (x: number) => Math.round(x * 100) / 100;
  return (
    <View style={styles.stepper}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable onPress={() => onChange(r2(value - step))} accessibilityRole="button" accessibilityLabel={`diminuisci ${label}`} style={styles.stepBtn}>
          <Text style={styles.stepBtnText}>−</Text>
        </Pressable>
        <Text style={styles.stepValue}>{fmt(value)}</Text>
        <Pressable onPress={() => onChange(r2(value + step))} accessibilityRole="button" accessibilityLabel={`aumenta ${label}`} style={styles.stepBtn}>
          <Text style={styles.stepBtnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ---------- Lavagna libera ----------
type Tool = 'punto' | 'segmento' | 'retta' | 'cerchio' | 'triangolo' | 'angolo' | 'muovi' | 'cancella';

const TOOLS: { key: Tool; labelKey: string; helpKey: string }[] = [
  { key: 'punto', labelKey: 'geo.point', helpKey: 'geo.help.punto' },
  { key: 'segmento', labelKey: 'geo.segment', helpKey: 'geo.help.segmento' },
  { key: 'retta', labelKey: 'geo.line', helpKey: 'geo.help.retta' },
  { key: 'cerchio', labelKey: 'geo.circle', helpKey: 'geo.help.cerchio' },
  { key: 'triangolo', labelKey: 'geo.triangle', helpKey: 'geo.help.triangolo' },
  { key: 'angolo', labelKey: 'geo.angle', helpKey: 'geo.help.angolo' },
  { key: 'muovi', labelKey: 'geo.move', helpKey: 'geo.help.muovi' },
  { key: 'cancella', labelKey: 'geo.erase', helpKey: 'geo.help.cancella' },
];

export function LavagnaView({ width, height }: { width: number; height: number }) {
  const styles = useStyles();
  const tr = useT();
  const [scene, setScene] = useState<Scene>(emptyScene());
  const [history, setHistory] = useState<Scene[]>([]);
  const [tool, setTool] = useState<Tool>('punto');
  const [pending, setPending] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [showMeasures, setShowMeasures] = useState(false);
  const [busy, setBusy] = useState(false);

  const prims = useMemo(() => scenePrims(scene), [scene]);
  const measures = useMemo(() => sceneMeasurements(scene), [scene]);
  const helpKey = TOOLS.find((x) => x.key === tool)?.helpKey ?? '';
  const help = helpKey ? tr(helpKey) : '';

  function commit(next: Scene) {
    setHistory((h) => [...h.slice(-39), scene]);
    setScene(next);
  }

  function undo() {
    const prev = history[history.length - 1];
    if (!prev) return;
    setScene(prev);
    setHistory(history.slice(0, -1));
    setPending([]);
  }

  function clearAll() {
    commit(emptyScene());
    setPending([]);
    setMessage(null);
  }

  function chooseTool(t: Tool) {
    setTool(t);
    setPending([]);
    setMessage(null);
  }

  function onTap(p: V.P, hitId?: string) {
    setMessage(null);
    if (tool === 'muovi') return;
    if (tool === 'cancella') {
      const hit = hitTest(scene, p, 0.35);
      if (!hit) return;
      commit(hit.kind === 'point' ? deletePoint(scene, hit.id) : deleteObject(scene, hit.id));
      setPending([]);
      return;
    }
    if (tool === 'punto') {
      if (hitId) {
        setMessage(tr('geo.alreadyPoint'));
        return;
      }
      commit(addPoint(scene, p).scene);
      return;
    }

    // Gli altri strumenti usano più punti: se il punto toccato non c'è, lo creo.
    let s = scene;
    let id = hitId;
    if (!id) {
      const r = addPoint(s, p);
      s = r.scene;
      id = r.id;
    }
    if (pending.includes(id)) {
      setMessage(tr('geo.samePoint'));
      return;
    }
    const need = tool === 'segmento' || tool === 'retta' || tool === 'cerchio' ? 2 : 3;
    const chosen = [...pending, id];
    if (chosen.length < need) {
      commit(s);
      setPending(chosen);
      return;
    }

    let next = s;
    if (tool === 'segmento') next = addObject(s, { kind: 'segment', a: chosen[0], b: chosen[1] });
    if (tool === 'retta') next = addObject(s, { kind: 'line', a: chosen[0], b: chosen[1] });
    if (tool === 'cerchio') next = addObject(s, { kind: 'circle', c: chosen[0], through: chosen[1] });
    if (tool === 'angolo') next = addObject(s, { kind: 'angle', a: chosen[0], v: chosen[1], b: chosen[2] });
    if (tool === 'triangolo') {
      const [p1, p2, p3] = chosen.map((i) => s.points[i].p);
      if (V.triangleArea(p1, p2, p3) < 1e-6) {
        commit(s);
        setPending(chosen.slice(0, 2));
        setMessage(tr('geo.collinear'));
        return;
      }
      next = addObject(s, { kind: 'polygon', ids: chosen });
    }
    commit(next);
    setPending([]);
  }

  function onDragStart() {
    setHistory((h) => [...h.slice(-39), scene]);
  }

  function onDragMove(id: string, p: V.P) {
    setScene((s) => movePoint(s, id, p));
  }

  async function exportNow() {
    setBusy(true);
    try {
      const svg = primsToSvg(prims, width, height);
      await exportHtmlAsPdf(geometryHtml(tr('geo.pdfTitle'), svg, measures), tr('geo.pdfFile'));
      setMessage(Platform.OS === 'web' ? tr('geo.printOpened') : tr('geo.pdfMade'));
    } catch {
      setMessage(tr('geo.pdfError'));
    } finally {
      setBusy(false);
    }
  }

  const pendingNames = pending.map((id) => scene.points[id]?.label ?? '?').join(', ');

  return (
    <View style={styles.stack}>
      <GeoCanvas
        width={width}
        height={height}
        prims={prims}
        dragEnabled={tool === 'muovi'}
        onTap={onTap}
        onDragStart={onDragStart}
        onDragMove={onDragMove}
      />
      <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
        <Chips options={TOOLS.map((x) => ({ key: x.key, label: tr(x.labelKey) }))} value={tool} onChange={chooseTool} color={BLUE} />
        <Muted>{help}</Muted>
        {pending.length > 0 ? <Text style={styles.info}>Hai scelto: {pendingNames}. Tocca il prossimo punto.</Text> : null}
        {message ? <ErrorText>{message}</ErrorText> : null}
        <View style={styles.row}>
          <Btn label={tr('common.cancel')} onPress={undo} />
          <Btn label={tr('common.clear')} onPress={clearAll} />
          <Btn label={showMeasures ? tr('geo.hideMeasures') : tr('geo.showMeasures')} onPress={() => setShowMeasures((v) => !v)} />
          <Btn
            label={busy ? tr('geo.preparing') : tr('geo.exportPdf')}
            primary
            color={BLUE}
            onPress={() => {
              if (!busy) exportNow();
            }}
          />
        </View>
        {showMeasures ? (
          <Card>
            {measures.length === 0 ? (
              <Muted>{tr('geo.noMeasures')}</Muted>
            ) : (
              measures.map((m) => (
                <Text key={m} style={styles.line}>
                  {m}
                </Text>
              ))
            )}
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}

// ---------- Costruzioni passo dopo passo ----------
const DEFAULT_BASE: Base = { A: V.pt(-2, -1), B: V.pt(3, -1), C: V.pt(-0.5, 2.5), P: V.pt(0.5, 2.5) };

export function CostruzioniView({ width, height }: { width: number; height: number }) {
  const styles = useStyles();
  const tr = useT();
  const [kind, setKind] = useState<ConstructionKind>('mediatrice');
  const [base, setBase] = useState<Base>(DEFAULT_BASE);
  const [step, setStep] = useState(0);

  const result = useMemo(() => {
    try {
      return { data: buildConstruction(kind, base), error: null as string | null };
    } catch (e) {
      // Le costruzioni lanciano una chiave del dizionario (geo.c.err.*): qui la traduco.
      const msg = e instanceof Error ? e.message : '';
      return { data: null, error: msg.startsWith('geo.') ? tr(msg) : tr('geo.movePoints') };
    }
  }, [kind, base, tr]);

  const stages = result.data?.stages ?? [];
  const index = Math.min(step, Math.max(0, stages.length - 1));
  const current = stages[index];
  const meta = CONSTRUCTIONS.find((c) => c.kind === kind) ?? CONSTRUCTIONS[0];

  function pickKind(k: ConstructionKind) {
    setKind(k);
    setStep(0);
  }

  function onDragMove(id: string, p: V.P) {
    if (id === 'A' || id === 'B' || id === 'C' || id === 'P') setBase((b) => ({ ...b, [id]: p }));
  }

  return (
    <View style={styles.stack}>
      <GeoCanvas
        width={width}
        height={height}
        prims={current ? current.prims : []}
        dragEnabled
        onDragMove={onDragMove}
      />
      <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
        <Chips
          options={CONSTRUCTIONS.map((c) => ({ key: c.kind, label: tr(c.titleKey) }))}
          value={kind}
          onChange={pickKind}
          color={BLUE}
        />
        <Muted>{tr(meta.introKey)}</Muted>
        {result.error ? <ErrorText>{result.error}</ErrorText> : null}
        {current ? (
          <Card>
            <Text style={styles.stepCount}>
              Passo {index + 1} di {stages.length}
            </Text>
            <Text style={styles.stepText}>{tr(current.textKey)}</Text>
            <View style={styles.row}>
              <Btn label={tr('common.back')} onPress={() => setStep(Math.max(0, index - 1))} />
              {index < stages.length - 1 ? (
                <Btn label={tr('common.next')} primary color={BLUE} onPress={() => setStep(index + 1)} />
              ) : (
                <Btn label={tr('geo.restart')} primary color={BLUE} onPress={() => setStep(0)} />
              )}
            </View>
            <Muted>{tr('geo.dragRepeats')}</Muted>
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}

// ---------- Centri e linee notevoli del triangolo ----------
type Tri = { A: V.P; B: V.P; C: V.P };
const DEFAULT_TRI: Tri = { A: V.pt(-3, -1.5), B: V.pt(2, -1.5), C: V.pt(-0.5, 2.5) };

const LINE_OPTIONS = [
  { key: 'mediane', labelKey: 'geo.medians' },
  { key: 'altezze', labelKey: 'geo.heights' },
  { key: 'bisettrici', labelKey: 'geo.bisectors' },
  { key: 'mediatrici', labelKey: 'geo.perpBisectors' },
];
const EXTRA_OPTIONS = [
  { key: 'circoscritta', labelKey: 'geo.circumcircle' },
  { key: 'inscritta', labelKey: 'geo.incircle' },
  { key: 'centri', labelKey: 'geo.centresGHIO' },
];

function toggleIn(set: Set<string>, key: string): Set<string> {
  const next = new Set(set);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

export function CentriView({ width, height }: { width: number; height: number }) {
  const styles = useStyles();
  const tr = useT();
  const [tri, setTri] = useState<Tri>(DEFAULT_TRI);
  const [shown, setShown] = useState<Set<string>>(new Set(['mediane', 'altezze']));

  const calc = useMemo(() => {
    try {
      const { A, B, C } = tri;
      const info = V.triangleInfo(A, B, C);
      const centers = {
        G: V.centroid(A, B, C),
        H: V.orthocenter(A, B, C),
        I: V.incenter(A, B, C),
        O: V.circumcenter(A, B, C),
      };
      return { info, centers, error: null as string | null };
    } catch (e) {
      // vec.ts lancia una chiave del dizionario (geo.err.*): qui la traduco.
      return { info: null, centers: null, error: e instanceof Error ? tr(e.message) : tr('geo.invalidTriangle') };
    }
  }, [tri]);

  const prims = useMemo<Prim[]>(() => {
    const out: Prim[] = [];
    const { A, B, C } = tri;
    out.push({ kind: 'polygon', pts: [A, B, C], color: COLORS.polygon, fill: 'rgba(37,99,235,0.08)' });
    const vertices: { name: string; p: V.P; o1: V.P; o2: V.P }[] = [
      { name: 'A', p: A, o1: B, o2: C },
      { name: 'B', p: B, o1: C, o2: A },
      { name: 'C', p: C, o1: A, o2: B },
    ];
    for (const v of vertices) {
      if (shown.has('mediane')) out.push({ kind: 'segment', a: v.p, b: V.midpoint(v.o1, v.o2), color: '#16A34A' });
      if (shown.has('altezze')) {
        const foot = V.footOnLine(v.p, V.lineThrough(v.o1, v.o2));
        out.push({ kind: 'segment', a: v.p, b: foot, color: '#EA580C' });
      }
      if (shown.has('bisettrici')) {
        const others = vertices.filter((w) => w.name !== v.name);
        const bis = V.angleBisector(others[0].p, v.p, others[1].p);
        out.push({ kind: 'line', p: bis.p, d: bis.d, color: '#7C3AED' });
      }
    }
    if (shown.has('mediatrici')) {
      out.push({ kind: 'line', ...V.perpendicularBisector(A, B), color: '#0891B2' });
      out.push({ kind: 'line', ...V.perpendicularBisector(B, C), color: '#0891B2' });
      out.push({ kind: 'line', ...V.perpendicularBisector(C, A), color: '#0891B2' });
    }
    if (calc.centers && calc.info) {
      if (shown.has('circoscritta') && calc.centers.O) out.push({ kind: 'circle', c: calc.centers.O, r: V.dist(calc.centers.O, A), color: '#0D9488' });
      if (shown.has('inscritta')) out.push({ kind: 'circle', c: calc.centers.I, r: calc.info.inradius, color: '#65A30D' });
      if (shown.has('centri')) {
        const { G, H, I, O } = calc.centers;
        out.push({ kind: 'point', p: G, label: 'G', color: COLORS.center });
        if (H) out.push({ kind: 'point', p: H, label: 'H', color: COLORS.center });
        out.push({ kind: 'point', p: I, label: 'I', color: COLORS.center });
        if (O) out.push({ kind: 'point', p: O, label: 'O', color: COLORS.center });
      }
    }
    out.push({ kind: 'point', p: A, label: 'A', id: 'A', draggable: true });
    out.push({ kind: 'point', p: B, label: 'B', id: 'B', draggable: true });
    out.push({ kind: 'point', p: C, label: 'C', id: 'C', draggable: true });
    return out;
  }, [tri, shown, calc]);

  function onDragMove(id: string, p: V.P) {
    if (id === 'A' || id === 'B' || id === 'C') setTri((t) => ({ ...t, [id]: p }));
  }

  const info = calc.info;
  const centers = calc.centers;
  const angleKindText = info
    ? info.angleKind === 'acutangolo'
      ? tr('geo.acuteNote')
      : info.angleKind === 'rettangolo'
        ? tr('geo.rightNote')
        : tr('geo.obtuseNote')
    : '';

  return (
    <View style={styles.stack}>
      <GeoCanvas width={width} height={height} prims={prims} dragEnabled onDragMove={onDragMove} />
      <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
        <Muted>{tr('geo.dragABC')}</Muted>
        <Toggles
          options={LINE_OPTIONS.map((o) => ({ key: o.key, label: tr(o.labelKey) }))}
          on={shown}
          onToggle={(k) => setShown((s) => toggleIn(s, k))}
        />
        <Toggles
          options={EXTRA_OPTIONS.map((o) => ({ key: o.key, label: tr(o.labelKey) }))}
          on={shown}
          onToggle={(k) => setShown((s) => toggleIn(s, k))}
        />
        {calc.error ? <ErrorText>{calc.error}</ErrorText> : null}
        {info && centers ? (
          <>
            <Card>
              <Text style={styles.cardTitle}>
                {fill(tr('geo.triangleIs'), {
                  size: tr('geo.tri.' + info.sizeKind),
                  angle: tr('geo.tri.' + info.angleKind),
                })}
              </Text>
              <Text style={styles.line}>{angleKindText}</Text>
              <Text style={styles.line}>
                {tr('geo.sides')} BC = {fmt(round2(info.sides[0]))} cm, CA = {fmt(round2(info.sides[1]))} cm, AB = {fmt(round2(info.sides[2]))} cm
              </Text>
              <Text style={styles.line}>
                {tr('geo.angles')} A = {fmt(round2(info.angles[0]))}°, B = {fmt(round2(info.angles[1]))}°, C = {fmt(round2(info.angles[2]))}°
              </Text>
              <Text style={styles.line}>
                {tr('geo.perimeter')} = {fmt(round2(info.perimeter))} cm · {tr('geo.area')} ={' '}
                {fmt(round2(info.area))} cm²
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>{tr('geo.fourCentres')}</Text>
              <Text style={styles.line}>{tr('geo.centreG')}</Text>
              <Text style={styles.line}>{tr('geo.centreH')}</Text>
              <Text style={styles.line}>{tr('geo.centreI')}</Text>
              <Text style={styles.line}>{tr('geo.centreO')}</Text>
              <Text style={styles.line}>
                G = ({fmt(round2(centers.G.x))}; {fmt(round2(centers.G.y))}) · I = ({fmt(round2(centers.I.x))}; {fmt(round2(centers.I.y))})
              </Text>
              {centers.O ? (
                <Text style={styles.line}>
                  O = ({fmt(round2(centers.O.x))}; {fmt(round2(centers.O.y))}) · raggio circoscritto = {fmt(round2(info.circumradius))} cm
                </Text>
              ) : null}
              {centers.H ? (
                <Text style={styles.line}>
                  H = ({fmt(round2(centers.H.x))}; {fmt(round2(centers.H.y))})
                </Text>
              ) : null}
            </Card>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const round2 = (x: number): number => Math.round(x * 100) / 100;

// ---------- Trasformazioni ----------
type TKind = 'traslazione' | 'rotazione' | 'simmetria' | 'omotetia';
type Axis = 'x' | 'y' | 'bisettrice' | 'origine';

const T_OPTIONS: { key: TKind; labelKey: string }[] = [
  { key: 'traslazione', labelKey: 'geo.translation' },
  { key: 'rotazione', labelKey: 'geo.rotation' },
  { key: 'simmetria', labelKey: 'geo.symmetry' },
  { key: 'omotetia', labelKey: 'geo.homothety' },
];
const AXIS_OPTIONS: { key: Axis; labelKey: string }[] = [
  { key: 'x', labelKey: 'geo.axisX' },
  { key: 'y', labelKey: 'geo.axisY' },
  { key: 'bisettrice', labelKey: 'geo.lineYX' },
  { key: 'origine', labelKey: 'geo.centreOh' },
];

const ORIGIN = V.pt(0, 0);

// La trasformazione di un punto, con la formula da mostrare allo studente.
function transformPoint(
  p: V.P,
  t: { kind: TKind; vx: number; vy: number; angle: number; axis: Axis; k: number },
  tr: Translate,
): { image: V.P; formula: string } {
  const f = (q: V.P) => `(${fmt(round2(q.x))}; ${fmt(round2(q.y))})`;
  switch (t.kind) {
    case 'traslazione': {
      const image = V.translatePt(p, V.pt(t.vx, t.vy));
      return { image, formula: `${f(p)} + (${fmt(t.vx)}; ${fmt(t.vy)}) = ${f(image)}` };
    }
    case 'rotazione': {
      const image = V.rotatePt(p, ORIGIN, t.angle);
      return { image, formula: fill(tr('geo.fRotate'), { p: f(p), deg: fmt(t.angle), img: f(image) }) };
    }
    case 'simmetria': {
      if (t.axis === 'origine') {
        const image = V.scale(p, -1);
        return { image, formula: fill(tr('geo.fCentreO'), { img: f(image) }) };
      }
      const line =
        t.axis === 'x'
          ? V.lineThrough(ORIGIN, V.pt(1, 0))
          : t.axis === 'y'
            ? V.lineThrough(ORIGIN, V.pt(0, 1))
            : V.lineThrough(ORIGIN, V.pt(1, 1));
      const image = V.reflectPtLine(p, line);
      const rule = t.axis === 'x' ? '(x; −y)' : t.axis === 'y' ? '(−x; y)' : '(y; x)';
      return { image, formula: `${rule}: ${f(p)} → ${f(image)}` };
    }
    case 'omotetia': {
      const image = V.homothetyPt(p, ORIGIN, t.k);
      return { image, formula: fill(tr('geo.fHomothety'), { k: fmt(t.k), img: f(image) }) };
    }
  }
}

export function TrasformazioniView({ width, height }: { width: number; height: number }) {
  const styles = useStyles();
  const tr = useT();
  const [tri, setTri] = useState<Tri>(DEFAULT_TRI);
  const [kind, setKind] = useState<TKind>('traslazione');
  const [vx, setVx] = useState(2);
  const [vy, setVy] = useState(1);
  const [angle, setAngle] = useState(90);
  const [axis, setAxis] = useState<Axis>('x');
  const [k, setK] = useState(2);

  const params = { kind, vx, vy, angle, axis, k };
  const error = kind === 'omotetia' && k === 0 ? tr('geo.kNotZero') : null;

  const images = useMemo(() => {
    if (error) return null;
    const names: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
    return names.map((n) => ({ name: n, ...transformPoint(tri[n], params, tr) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tri, kind, vx, vy, angle, axis, k, error, tr]);

  const prims = useMemo<Prim[]>(() => {
    const out: Prim[] = [];
    out.push({ kind: 'polygon', pts: [tri.A, tri.B, tri.C], color: COLORS.polygon, fill: 'rgba(37,99,235,0.08)' });
    if (images) {
      out.push({ kind: 'polygon', pts: images.map((i) => i.image), color: COLORS.image, fill: 'rgba(219,39,119,0.06)', dashed: true });
      for (const im of images) out.push({ kind: 'point', p: im.image, label: `${im.name}'`, color: COLORS.image });
    }
    if (kind === 'simmetria' && axis !== 'origine') {
      const line = axis === 'x' ? V.pt(1, 0) : axis === 'y' ? V.pt(0, 1) : V.pt(1, 1);
      out.push({ kind: 'line', p: ORIGIN, d: line, color: COLORS.guide, dashed: true });
    }
    if (kind === 'rotazione' || kind === 'omotetia' || (kind === 'simmetria' && axis === 'origine')) {
      out.push({ kind: 'point', p: ORIGIN, label: 'O', color: COLORS.center });
    }
    out.push({ kind: 'point', p: tri.A, label: 'A', id: 'A', draggable: true });
    out.push({ kind: 'point', p: tri.B, label: 'B', id: 'B', draggable: true });
    out.push({ kind: 'point', p: tri.C, label: 'C', id: 'C', draggable: true });
    return out;
  }, [tri, images, kind, axis]);

  function onDragMove(id: string, p: V.P) {
    if (id === 'A' || id === 'B' || id === 'C') setTri((t) => ({ ...t, [id]: p }));
  }

  const f = (q: V.P) => `(${fmt(round2(q.x))}; ${fmt(round2(q.y))})`;

  return (
    <View style={styles.stack}>
      <GeoCanvas width={width} height={height} prims={prims} dragEnabled onDragMove={onDragMove} />
      <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
        <Chips
          options={T_OPTIONS.map((o) => ({ key: o.key, label: tr(o.labelKey) }))}
          value={kind}
          onChange={setKind}
          color={BLUE}
        />
        {kind === 'traslazione' ? (
          <View style={styles.row}>
            <Stepper label={tr('geo.vectorX')} value={vx} step={0.5} onChange={setVx} />
            <Stepper label={tr('geo.vectorY')} value={vy} step={0.5} onChange={setVy} />
          </View>
        ) : null}
        {kind === 'rotazione' ? (
          <Stepper label={tr('geo.angleDeg')} value={angle} step={15} onChange={setAngle} />
        ) : null}
        {kind === 'simmetria' ? (
          <Chips
            options={AXIS_OPTIONS.map((o) => ({ key: o.key, label: tr(o.labelKey) }))}
            value={axis}
            onChange={setAxis}
            color={BLUE}
          />
        ) : null}
        {kind === 'omotetia' ? (
          <Stepper label={tr('geo.ratioK')} value={k} step={0.5} onChange={setK} />
        ) : null}
        {error ? <ErrorText>{error}</ErrorText> : null}
        {images ? (
          <Card>
            <Text style={styles.cardTitle}>{tr('geo.howEachVertex')}</Text>
            {images.map((im) => (
              <Text key={im.name} style={styles.line}>
                {im.name} {f(tri[im.name])} → {im.name}' {f(im.image)}
              </Text>
            ))}
            <Text style={styles.stepText}>
              {tr('geo.stepForA')} {images[0].formula}
            </Text>
          </Card>
        ) : null}
        <Muted>{tr('geo.dashedIsImage')}</Muted>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((C) => ({
  stack: { flex: 1, gap: 10 },
  panel: { flex: 1 },
  panelContent: { gap: 10, paddingBottom: 30 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  info: { color: BLUE, fontWeight: '700' },
  line: { fontSize: 14, color: C.body, lineHeight: 21 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: C.text },
  stepCount: { fontSize: 13, fontWeight: '800', color: BLUE, textTransform: 'uppercase' },
  stepText: { fontSize: 16, color: C.text, lineHeight: 23 },
  toggle: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  toggleOn: { backgroundColor: BLUE, borderColor: BLUE },
  toggleText: { color: C.text, fontWeight: '600', fontSize: 13 },
  toggleTextOn: { color: C.onAccent },
  stepper: { gap: 4, minWidth: 130 },
  stepperLabel: { fontSize: 12, fontWeight: '700', color: C.muted },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { fontSize: 18, fontWeight: '800', color: C.text },
  stepValue: { fontSize: 16, fontWeight: '800', color: C.text, minWidth: 50, textAlign: 'center' },
  pressed: { opacity: 0.8 },
}));
