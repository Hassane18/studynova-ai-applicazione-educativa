// Le schede del calcolo: derivate, integrali, limiti, studio della funzione.
import { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { describeLimit, limitAtInfinity, limitAtPoint } from '../../lib/calculus/limits';
import * as P from '../../lib/calculus/poly';
import { fill, useT, type Translate } from '../../lib/i18n';
import { fracToDecimal, fracToString, localizeDecimal, type Step } from '../../lib/math/numbers';
import { Btn, Card, Chips, ErrorText, errorText, Muted, ResultBox, StepsReveal, stepText, usePalette } from '../ui';
import { MathText } from '../Fraction';
import { PolyPlot, type PlotPoint } from './PolyPlot';
import { useTheme } from '../../lib/theme';

const VIOLET = '#7C3AED';

// Il calcolo ha il suo riquadro viola. Serve in due versioni, altrimenti nel tema
// scuro resta lavanda chiaro con sopra il testo chiaro dell'app: illeggibile.
function viola(scuro: boolean) {
  return scuro
    ? { sfondo: '#2E1D52', testo: '#DDD6FE' }
    : { sfondo: '#EDE9FE', testo: '#4C1D95' };
}
const r3 = (x: number): string => localizeDecimal((Math.round(x * 1000) / 1000).toString());

// Campo di testo per polinomi e numeri (senza correzione automatica).
function Field({ label, value, onChangeText }: { label: string; value: string; onChangeText: (t: string) => void }) {
  const C = usePalette();
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: C.muted }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel={label}
        style={{
          backgroundColor: C.card,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: C.border,
          paddingHorizontal: 12,
          paddingVertical: 10,
          fontSize: 17,
          color: C.text,
        }}
      />
    </View>
  );
}

// ---------- Derivate ----------
export function DerivateView() {
  const { scheme } = useTheme();
  const v = viola(scheme === 'dark');
  const C = usePalette();
  const t = useT();
  const [text, setText] = useState('x^3 - 3x');
  const [x0, setX0] = useState('2');
  const out = useMemo(() => {
    try {
      const p = P.parsePoly(text);
      const d = P.derivative(p);
      const tangent = x0.trim() === '' ? null : P.tangentAt(p, P.parseFrac(x0)).result;
      const steps = x0.trim() === '' ? d.steps : P.tangentAt(p, P.parseFrac(x0)).steps;
      return { d: d.result, tangent, steps, error: null as string | null };
      // I motori lanciano la chiave del messaggio, non la frase: la traduce la schermata.
    } catch (e) {
      return { d: null, tangent: null, steps: [] as (string | Step)[], error: errorText(e, t) };
    }
  }, [text, x0, t]);

  return (
    <View style={{ gap: 12 }}>
      <Field label={t('calc.f.fx3x')} value={text} onChangeText={setText} />
      <Field label={t('calc.f.x0')} value={x0} onChangeText={setX0} />
      {out.error ? <ErrorText>{out.error}</ErrorText> : null}
      {out.d ? (
        <ResultBox title={t('calc.derivative')} color={v.sfondo}>
          <MathText style={{ fontSize: 20, fontWeight: '800', color: v.testo }}>
            {`f′(x) = ${P.polyToString(out.d)}`}
          </MathText>
          {out.tangent ? (
            <>
              <MathText style={{ fontSize: 15, color: C.text }}>
                {fill(t('calc.slopeAtX0'), { m: fracToString(out.tangent.m) })}
              </MathText>
              <MathText style={{ fontSize: 15, color: C.text }}>
                {fill(t('calc.tangentLine'), { eq: out.tangent.equation })}
              </MathText>
            </>
          ) : null}
        </ResultBox>
      ) : null}
      {out.steps.length > 0 ? (
        <Card>
          <StepsReveal steps={out.steps} color={VIOLET} />
        </Card>
      ) : null}
      <Muted>{t('calc.derNote')}</Muted>
    </View>
  );
}

// ---------- Integrali ----------
export function IntegraliView() {
  const { scheme } = useTheme();
  const v = viola(scheme === 'dark');
  const C = usePalette();
  const t = useT();
  const [text, setText] = useState('3x^2 + 2x');
  const [a, setA] = useState('0');
  const [b, setB] = useState('2');
  const out = useMemo(() => {
    try {
      const p = P.parsePoly(text);
      const aF = P.parseFrac(a);
      const bF = P.parseFrac(b);
      const F = P.antiderivative(p);
      const def = P.definiteIntegral(p, aF, bF);
      const area = P.areaBetween(p, fracToDecimal(aF), fracToDecimal(bF));
      return { F: F.result, def, area, error: null as string | null };
    } catch (e) {
      return { F: null, def: null, area: null, error: errorText(e, t) };
    }
  }, [text, a, b, t]);

  return (
    <View style={{ gap: 12 }}>
      <Field label={t('calc.f.fx3x2')} value={text} onChangeText={setText} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field label={t('calc.f.fromA')} value={a} onChangeText={setA} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label={t('calc.f.toB')} value={b} onChangeText={setB} />
        </View>
      </View>
      {out.error ? <ErrorText>{out.error}</ErrorText> : null}
      {out.F && out.def && out.area ? (
        <>
          <ResultBox title={t('calc.antiderivative')} color={v.sfondo}>
            <MathText style={{ fontSize: 20, fontWeight: '800', color: v.testo }}>
              {`F(x) = ${P.polyToString(out.F)} + C`}
            </MathText>
          </ResultBox>
          <ResultBox title={t('calc.definiteIntegral')} color={v.sfondo}>
            <MathText style={{ fontSize: 20, fontWeight: '800', color: v.testo }}>
              {fill(t('calc.integralFromTo'), { a, b, value: fracToString(out.def.result) })}
            </MathText>
            <Text style={{ fontSize: 15, color: C.text }}>
              {fill(t('calc.areaUnder'), { value: r3(out.area.result) })}
            </Text>
          </ResultBox>
          <Card>
            <StepsReveal steps={out.def.steps} color={VIOLET} />
          </Card>
          <Card>
            <StepsReveal steps={out.area.steps} color={VIOLET} />
          </Card>
        </>
      ) : null}
      <Muted>{t('calc.intNote')}</Muted>
    </View>
  );
}

// ---------- Limiti ----------
type LimitMode = 'a' | 'pinf' | 'ninf';
// Le etichette sono notazione, uguale in tutte le lingue.
const LIMIT_MODES: { key: LimitMode; label: string }[] = [
  { key: 'a', label: 'x → a' },
  { key: 'pinf', label: 'x → +∞' },
  { key: 'ninf', label: 'x → −∞' },
];

export function LimitiView() {
  const { scheme } = useTheme();
  const v = viola(scheme === 'dark');
  const t = useT();
  const [num, setNum] = useState('x^2 - 4');
  const [den, setDen] = useState('x - 2');
  const [mode, setMode] = useState<LimitMode>('a');
  const [point, setPoint] = useState('2');
  const out = useMemo(() => {
    try {
      const N = P.parsePoly(num);
      const D = P.parsePoly(den);
      const r = mode === 'a' ? limitAtPoint(N, D, P.parseFrac(point)) : limitAtInfinity(N, D, mode === 'pinf' ? '+∞' : '−∞');
      return { result: r.result, steps: r.steps, error: null as string | null };
    } catch (e) {
      return { result: null, steps: [] as (string | Step)[], error: errorText(e, t) };
    }
  }, [num, den, mode, point, t]);

  const target = mode === 'a' ? `x → ${point}` : mode === 'pinf' ? 'x → +∞' : 'x → −∞';
  return (
    <View style={{ gap: 12 }}>
      <Muted>{t('calc.limNote')}</Muted>
      <Field label={t('calc.f.numerator')} value={num} onChangeText={setNum} />
      <Field label={t('calc.f.denominator')} value={den} onChangeText={setDen} />
      <Chips options={LIMIT_MODES} value={mode} onChange={setMode} color={VIOLET} />
      {mode === 'a' ? <Field label={t('calc.f.pointA')} value={point} onChangeText={setPoint} /> : null}
      {out.error ? <ErrorText>{out.error}</ErrorText> : null}
      {out.result ? (
        <ResultBox title={fill(t('calc.limitFor'), { target })} color={v.sfondo}>
          <MathText style={{ fontSize: 22, fontWeight: '800', color: v.testo }}>
            {stepText(describeLimit(out.result), t)}
          </MathText>
        </ResultBox>
      ) : null}
      {out.steps.length > 0 ? (
        <Card>
          <StepsReveal steps={out.steps} color={VIOLET} />
        </Card>
      ) : null}
    </View>
  );
}

// ---------- Studio della funzione ----------
export function StudioView({ width }: { width: number }) {
  const { scheme } = useTheme();
  const v = viola(scheme === 'dark');
  const C = usePalette();
  const t = useT();
  const [text, setText] = useState('x^3 - 3x');
  const W = Math.min(width - 32, 560);
  const H = Math.round(W * 0.7);
  const out = useMemo(() => {
    try {
      const p = P.parsePoly(text);
      const s = P.studyPoly(p);
      return { p, s: s.result, steps: s.steps, error: null as string | null };
    } catch (e) {
      return { p: null, s: null, steps: [] as (string | Step)[], error: errorText(e, t) };
    }
  }, [text, t]);

  // Finestra del grafico: tutti gli zeri e i punti critici devono vedersi.
  const interesting = out.s ? [...out.s.zeros, ...out.s.critical.map((c) => c.x)] : [];
  const lo = Math.max(-10, Math.min(-3, ...interesting) - 1);
  const hi = Math.min(10, Math.max(3, ...interesting) + 1);
  const points: PlotPoint[] = out.s
    ? [
        ...out.s.zeros.map((x) => ({ x, y: 0, color: '#DC2626' })),
        ...out.s.critical.map((c) => ({ x: c.x, y: c.y, color: '#EA580C' })),
      ]
    : [];

  return (
    <View style={{ gap: 12 }}>
      <Field label={t('calc.f.fx')} value={text} onChangeText={setText} />
      {out.error ? <ErrorText>{out.error}</ErrorText> : null}
      {out.p && out.s ? (
        <>
          <PolyPlot width={W} height={H} f={out.p} df={P.derivative(out.p).result} xmin={lo} xmax={hi} points={points} />
          <Muted>{t('calc.plotLegend')}</Muted>
          <ResultBox title={t('calc.summary')} color={v.sfondo}>
            <Text style={{ fontSize: 15, color: C.text }}>
              {fill(t('calc.zeros'), {
                list: out.s.zeros.length ? out.s.zeros.map((x) => r3(x)).join('; ') : t('calc.none'),
              })}
            </Text>
            <Text style={{ fontSize: 15, color: C.text }}>
              {fill(t('calc.yIntercept'), { value: r3(out.s.intercept) })}
            </Text>
            {out.s.critical.map((c) => (
              <Text key={`c${c.x}`} style={{ fontSize: 15, color: C.text }}>
                {fill(t('calc.criticalRow'), { x: r3(c.x), kind: t(`calc.kind.${c.kind}`), y: r3(c.y) })}
              </Text>
            ))}
            {out.s.monotone.map((m, i) => (
              <Text key={`m${i}`} style={{ fontSize: 15, color: C.text }}>
                {fill(t('calc.monotoneRow'), {
                  from: m.from === null ? '−∞' : r3(m.from),
                  to: m.to === null ? '+∞' : r3(m.to),
                  trend: t(`calc.trend.${m.trend}`),
                })}
              </Text>
            ))}
          </ResultBox>
          <Card>
            <StepsReveal steps={out.steps} color={VIOLET} />
          </Card>
          <Btn label={t('calc.tryAgain')} onPress={() => setText('x^3 - 4x')} />
        </>
      ) : null}
    </View>
  );
}
