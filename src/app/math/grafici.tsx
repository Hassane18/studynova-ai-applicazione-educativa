import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Btn, Card, Chips, Muted, Title } from '../../components/math/ui';
import {
  defaultSpec,
  describeFn,
  domainStep,
  evalFn,
  FN_KINDS,
  intersections,
  quadraticVertex,
  sampleSegments,
  tangentAt,
  valueTable,
  verticalAsymptotes,
  zeros,
  type FnKind,
  type FnSpec,
  type Pt,
} from '../../lib/math/functions';
import { fmt } from '../../lib/math/numbers';
import { fill, useT, type Translate } from '../../lib/i18n';
import { adaptAccent, makeStyles, usePalette, useTheme } from '../../lib/theme';

type Window = { xmin: number; xmax: number; ymin: number; ymax: number };
const COLORS = ['#4F46E5', '#DB2777', '#0F766E'];
// Nel tema scuro gli stessi colori, schiariti: su fondo nero l'indaco pieno
// quasi sparisce. Di giorno restano identici a prima.
const NAMES = ['f', 'g', 'h'];
const START_WINDOW: Window = { xmin: -6, xmax: 6, ymin: -6, ymax: 6 };

// Passo "bello" per le graduazioni: 1, 2 o 5 moltiplicato per una potenza di 10.
function niceStep(range: number): number {
  const raw = range / 8;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  const nice = m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10;
  return nice * p;
}

const round2 = (x: number): number => Math.round(x * 100) / 100;

// Pulsanti − e + per modificare un parametro.
function Stepper({
  label,
  value,
  onChange,
  step,
  t,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step: number;
  t: Translate;
}) {
  const styles = useStyles();
  return (
    <View style={styles.stepper}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable
          onPress={() => onChange(round2(value - step))}
          accessibilityRole="button"
          accessibilityLabel={fill(t('graf.decrease'), { label })}
          style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
        >
          <Text style={styles.stepBtnText}>−</Text>
        </Pressable>
        <Text style={styles.stepValue}>{fmt(value)}</Text>
        <Pressable
          onPress={() => onChange(round2(value + step))}
          accessibilityRole="button"
          accessibilityLabel={fill(t('graf.increase'), { label })}
          style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
        >
          <Text style={styles.stepBtnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function GraficiLab() {
  const styles = useStyles();
  const C = usePalette();
  const { scheme } = useTheme();
  const colori = COLORS.map((c) => adaptAccent(c, scheme));
  const t = useT();
  const { width } = useWindowDimensions();
  const W = Math.min(width - 40, 640);
  const H = Math.round(W * 0.66);

  const [specs, setSpecs] = useState<FnSpec[]>([
    { kind: 'quadratica', a: 1, b: 0, c: -4 },
    { kind: 'lineare', a: 1, b: 0, c: 0 },
    defaultSpec('seno'),
  ]);
  const [enabled, setEnabled] = useState([true, true, false]);
  const [selected, setSelected] = useState(0);
  const [win, setWin] = useState<Window>(START_WINDOW);
  const [tangentX, setTangentX] = useState(1);

  const { xmin, xmax, ymin, ymax } = win;
  const px = (x: number) => ((x - xmin) / (xmax - xmin)) * W;
  const py = (y: number) => H - ((y - ymin) / (ymax - ymin)) * H;

  const active = specs.map((s, i) => ({ spec: s, index: i })).filter((o) => enabled[o.index]);

  // Disegno: segmenti di ogni funzione attiva, calcolati solo quando cambia la finestra o una funzione.
  const drawn = useMemo(
    () =>
      active.map((o) => ({
        index: o.index,
        segments: sampleSegments(o.spec, xmin, xmax, ymin, ymax, 500),
      })),
    [specs, enabled, xmin, xmax, ymin, ymax], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Studio della funzione selezionata: zeri, intercetta, vertice, asintoti.
  const sel = specs[selected];
  const selZeros = useMemo(() => zeros(sel, xmin, xmax), [sel, xmin, xmax]);
  const selIntercept = evalFn(sel, 0);
  const vertex = sel.kind === 'quadratica' ? quadraticVertex(sel.a, sel.b, sel.c) : null;
  const tangent = useMemo(() => tangentAt(sel, tangentX), [sel, tangentX]);

  // Intersezioni tra tutte le coppie di funzioni attive.
  const pairs: { a: number; b: number; points: Pt[] }[] = [];
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      pairs.push({
        a: active[i].index,
        b: active[j].index,
        points: intersections(active[i].spec, active[j].spec, xmin, xmax),
      });
    }
  }

  const xStep = niceStep(xmax - xmin);
  const yStep = niceStep(ymax - ymin);
  const ticksX: number[] = [];
  for (let x = Math.ceil(xmin / xStep) * xStep; x <= xmax + 1e-9; x += xStep) ticksX.push(round2(x));
  const ticksY: number[] = [];
  for (let y = Math.ceil(ymin / yStep) * yStep; y <= ymax + 1e-9; y += yStep) ticksY.push(round2(y));

  function zoom(factor: number) {
    const cx = (xmin + xmax) / 2;
    const cy = (ymin + ymax) / 2;
    const hx = ((xmax - xmin) / 2) * factor;
    const hy = ((ymax - ymin) / 2) * factor;
    setWin({ xmin: cx - hx, xmax: cx + hx, ymin: cy - hy, ymax: cy + hy });
  }

  function pan(dx: number, dy: number) {
    const sx = (xmax - xmin) * 0.25 * dx;
    const sy = (ymax - ymin) * 0.25 * dy;
    setWin({ xmin: xmin + sx, xmax: xmax + sx, ymin: ymin + sy, ymax: ymax + sy });
  }

  function updateSpec(index: number, patch: Partial<FnSpec>) {
    setSpecs((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function changeKind(index: number, kind: FnKind) {
    setSpecs((prev) => prev.map((s, i) => (i === index ? { ...defaultSpec(kind) } : s)));
  }

  const kindParams = FN_KINDS.find((k) => k.kind === sel.kind)!;
  const warnings: string[] = [];
  if (sel.kind === 'logaritmica' && (sel.b <= 0 || sel.b === 1)) warnings.push('graf.warn.logBase');
  if (sel.kind === 'esponenziale' && sel.b <= 0) warnings.push('graf.warn.expBase');
  // Il dominio arriva come chiave più valori: lo scrivo nella lingua scelta.
  const domain = domainStep(sel);
  const domainLabel = fill(t(domain.key), domain.values ?? {});
  const kindLabel = (k: FnKind): string => t(FN_KINDS.find((x) => x.kind === k)!.label);

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ headerShown: true, title: t('graf.title') }} />
      <Title>{t('graf.hub')}</Title>
      <Muted>{t('graf.intro')}</Muted>

      {/* Scelta delle funzioni */}
      <Card>
        <View style={styles.tabsRow}>
          {specs.map((_, i) => (
            <Pressable
              key={i}
              onPress={() => setSelected(i)}
              accessibilityRole="button"
              accessibilityState={{ selected: selected === i }}
              style={({ pressed }) => [
                styles.fnTab,
                { borderColor: colori[i] },
                selected === i && { backgroundColor: COLORS[i] },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.fnTabText, { color: selected === i ? C.onAccent : colori[i] }]}>
                {NAMES[i]}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.formula, { color: colori[selected] }]}>{describeFn(sel)}</Text>
        <Chips
          options={FN_KINDS.map((k) => ({ key: k.kind, label: t(k.label) }))}
          value={sel.kind}
          onChange={(k) => changeKind(selected, k)}
        />
        <View style={styles.steppers}>
          {kindParams.params.map((p) => (
            <Stepper
              key={p}
              label={t(kindParams.names[p])}
              value={sel[p]}
              step={0.5}
              onChange={(v) => updateSpec(selected, { [p]: v })}
              t={t}
            />
          ))}
        </View>
        {warnings.map((w) => (
          <Text key={w} style={styles.warning}>
            {t(w)}
          </Text>
        ))}
        <View style={styles.toggles}>
          {specs.map((s, i) => (
            <Btn
              key={i}
              label={`${enabled[i] ? '✓' : ''} ${NAMES[i]}: ${kindLabel(s.kind)}`}
              onPress={() => setEnabled((prev) => prev.map((on, j) => (j === i ? !on : on)))}
            />
          ))}
        </View>
      </Card>

      {/* Grafico */}
      <Card>
        <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <Rect x={0} y={0} width={W} height={H} fill={C.card} />
          {ticksX.map((x) => (
            <Line key={`gx${x}`} x1={px(x)} y1={0} x2={px(x)} y2={H} stroke={C.line} strokeWidth={1} />
          ))}
          {ticksY.map((y) => (
            <Line key={`gy${y}`} x1={0} y1={py(y)} x2={W} y2={py(y)} stroke={C.line} strokeWidth={1} />
          ))}
          {xmin < 0 && xmax > 0 ? <Line x1={px(0)} y1={0} x2={px(0)} y2={H} stroke={C.text} strokeWidth={1.5} /> : null}
          {ymin < 0 && ymax > 0 ? <Line x1={0} y1={py(0)} x2={W} y2={py(0)} stroke={C.text} strokeWidth={1.5} /> : null}
          {ticksX.filter((x) => x !== 0).map((x) => (
            <SvgText key={`tx${x}`} x={px(x)} y={Math.min(py(0) + 12, H - 4)} fontSize={10} fill={C.muted} textAnchor="middle">
              {fmt(x)}
            </SvgText>
          ))}
          {ticksY.filter((y) => y !== 0).map((y) => (
            <SvgText key={`ty${y}`} x={Math.max(px(0) - 4, 14)} y={py(y) + 3} fontSize={10} fill={C.muted} textAnchor="end">
              {fmt(y)}
            </SvgText>
          ))}
          {drawn.map((d) =>
            d.segments.map((seg, k) => (
              <Path
                key={`${d.index}-${k}`}
                d={seg.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(p.x).toFixed(1)} ${py(p.y).toFixed(1)}`).join(' ')}
                stroke={colori[d.index]}
                strokeWidth={2.5}
                fill="none"
              />
            )),
          )}
          {/* Zeri della funzione selezionata */}
          {selZeros.map((x) => (
            <Circle key={`z${x}`} cx={px(x)} cy={py(0)} r={4} fill={colori[selected]} />
          ))}
          {/* Intersezioni tra coppie di funzioni */}
          {pairs.flatMap((p) =>
            p.points.map((pt) => (
              <Circle key={`i${p.a}${p.b}${pt.x}`} cx={px(pt.x)} cy={py(pt.y)} r={5} fill="#F59E0B" stroke={C.text} strokeWidth={1} />
            )),
          )}
          {/* Tangente nel punto scelto */}
          {tangent ? (
            <>
              <Line
                x1={px(xmin)}
                y1={py(tangent.m * (xmin - tangent.x0) + tangent.y0)}
                x2={px(xmax)}
                y2={py(tangent.m * (xmax - tangent.x0) + tangent.y0)}
                stroke={colori[selected]}
                strokeWidth={1.2}
                strokeDasharray="6 4"
              />
              <Circle cx={px(tangent.x0)} cy={py(tangent.y0)} r={4} fill={C.card} stroke={colori[selected]} strokeWidth={2} />
            </>
          ) : null}
        </Svg>
        <Muted>{t('graf.legend')}</Muted>

        <View style={styles.controls}>
          <Btn label={t('graf.zoomIn')} onPress={() => zoom(0.5)} />
          <Btn label={t('graf.zoomOut')} onPress={() => zoom(2)} />
          <Btn label="←" onPress={() => pan(-1, 0)} />
          <Btn label="→" onPress={() => pan(1, 0)} />
          <Btn label="↑" onPress={() => pan(0, 1)} />
          <Btn label="↓" onPress={() => pan(0, -1)} />
          <Btn label={t('graf.reset')} onPress={() => setWin(START_WINDOW)} />
        </View>
      </Card>

      {/* Studio della funzione selezionata */}
      <Card>
        <Text style={styles.section}>{fill(t('graf.study'), { name: NAMES[selected] })}</Text>
        <Text style={styles.line}>{fill(t('graf.domain'), { text: domainLabel })}</Text>
        <Text style={styles.line}>
          {fill(t('graf.zeros'), {
            list: selZeros.length === 0 ? t('graf.noZeros') : selZeros.map((x) => `x = ${fmt(round2(x))}`).join(',  '),
          })}
        </Text>
        <Text style={styles.line}>
          {fill(t('graf.yIntercept'), {
            point: Number.isFinite(selIntercept) ? `(0, ${fmt(round2(selIntercept))})` : t('graf.undefined'),
          })}
        </Text>
        {vertex ? (
          <Text style={styles.line}>
            {fill(t('graf.vertex'), { x: fmt(round2(vertex.x)), y: fmt(round2(vertex.y)) })}
          </Text>
        ) : null}
        {verticalAsymptotes(sel).length > 0 ? (
          <Text style={styles.line}>{fill(t('graf.asymptote'), { list: verticalAsymptotes(sel).join(', ') })}</Text>
        ) : null}
      </Card>

      {/* Tangente */}
      <Card>
        <Text style={styles.section}>{fill(t('graf.tangentOf'), { name: NAMES[selected] })}</Text>
        <Stepper label={t('graf.f.x0')} value={tangentX} step={0.5} onChange={setTangentX} t={t} />
        {tangent ? (
          <>
            <Text style={styles.line}>{fill(t('graf.slope'), { m: fmt(round2(tangent.m)) })}</Text>
            <Text style={styles.line}>{fill(t('graf.tangentLine'), { eq: tangent.equation })}</Text>
          </>
        ) : (
          <Text style={styles.line}>{t('graf.noTangent')}</Text>
        )}
        <Muted>{t('graf.tangentNote')}</Muted>
      </Card>

      {/* Intersezioni */}
      <Card>
        <Text style={styles.section}>{t('graf.intersections')}</Text>
        {pairs.length === 0 ? <Muted>{t('graf.needTwo')}</Muted> : null}
        {pairs.map((p) => (
          <Text key={`${p.a}${p.b}`} style={styles.line}>
            {fill(t('graf.pairLine'), {
              f: NAMES[p.a],
              g: NAMES[p.b],
              points:
                p.points.length === 0
                  ? t('graf.noPoints')
                  : p.points.map((pt) => `(${fmt(round2(pt.x))}, ${fmt(round2(pt.y))})`).join('  '),
            })}
          </Text>
        ))}
      </Card>

      {/* Tabella dei valori */}
      <Card>
        <Text style={styles.section}>{fill(t('graf.valueTable'), { name: NAMES[selected] })}</Text>
        <View style={styles.table}>
          {valueTable(sel, [-3, -2, -1, 0, 1, 2, 3]).map((r) => (
            <View key={r.x} style={styles.cell}>
              <Text style={styles.cellX}>x = {fmt(r.x)}</Text>
              <Text style={styles.cellY}>{r.y === null ? '—' : fmt(round2(r.y))}</Text>
            </View>
          ))}
        </View>
      </Card>
    </ScrollView>
  );
}

const useStyles = makeStyles((C) => ({
  container: { padding: 20, gap: 14, backgroundColor: C.bg, minHeight: '100%' },
  tabsRow: { flexDirection: 'row', gap: 8 },
  fnTab: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, borderWidth: 2, backgroundColor: C.card },
  fnTabText: { fontWeight: '800', fontSize: 15 },
  formula: { fontSize: 19, fontWeight: '800' },
  steppers: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stepper: { gap: 4, minWidth: 130 },
  stepperLabel: { fontSize: 12, fontWeight: '700', color: C.muted },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontSize: 18, fontWeight: '800', color: C.text },
  stepValue: { fontSize: 17, fontWeight: '800', color: C.text, minWidth: 48, textAlign: 'center' },
  warning: { color: C.error, fontWeight: '600' },
  toggles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  section: { fontSize: 17, fontWeight: '800', color: C.text },
  line: { fontSize: 15, color: C.body, lineHeight: 22 },
  table: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { backgroundColor: C.accentSoft, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, minWidth: 88 },
  cellX: { fontSize: 12, color: C.strong, fontWeight: '700' },
  cellY: { fontSize: 16, color: C.text, fontWeight: '800' },
  pressed: { opacity: 0.8 },
}));
