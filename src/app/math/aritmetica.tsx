import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, Chips, ErrorText, Muted, NumField, parseNum, ResultBox, StepsReveal, Title } from '../../components/math/ui';
import { MathText } from '../../components/Fraction';
import { fill, useT } from '../../lib/i18n';
import {
  fmt,
  fracOperation,
  fracToDecimal,
  fracToString,
  localizeDecimal,
  gcdSteps,
  isPrime,
  lcmSteps,
  percentFromParts,
  percentOf,
  powerForm,
  primeFactorization,
  solveProportion,
  type Solved,
  type Step,
} from '../../lib/math/numbers';
import { makeStyles } from '../../lib/theme';

type Tab = 'frazioni' | 'mcd' | 'primi' | 'percentuali' | 'proporzioni' | 'unita';
type Computed = { steps: (string | Step)[]; summary: string[] } | { error: string };

// Le etichette sono chiavi del dizionario: il componente le passa a t() quando
// disegna, perché qui, fuori dal componente, la lingua scelta non è ancora nota.
const TABS: { key: Tab; label: string }[] = [
  { key: 'frazioni', label: 'arit.tab.frac' },
  { key: 'mcd', label: 'arit.tab.gcd' },
  { key: 'primi', label: 'arit.tab.primes' },
  { key: 'percentuali', label: 'arit.tab.pct' },
  { key: 'proporzioni', label: 'arit.tab.prop' },
  { key: 'unita', label: 'arit.tab.units' },
];

// I segni delle operazioni e i simboli delle unità sono gli stessi in tutte le
// lingue: restano scritti qui, non nel dizionario.
const OPS = [
  { key: '+' as const, label: '+' },
  { key: '−' as const, label: '−' },
  { key: '×' as const, label: '×' },
  { key: '÷' as const, label: '÷' },
];
type Op = (typeof OPS)[number]['key'];

const LENGTH: { key: string; label: string; metres: number }[] = [
  { key: 'km', label: 'km', metres: 1000 },
  { key: 'm', label: 'm', metres: 1 },
  { key: 'dm', label: 'dm', metres: 0.1 },
  { key: 'cm', label: 'cm', metres: 0.01 },
  { key: 'mm', label: 'mm', metres: 0.001 },
];

// Ogni scheda ha i suoi campi, con un esempio già pronto da provare.
export default function AritmeticaLab() {
  const styles = useStyles();
  const t = useT();
  const [tab, setTab] = useState<Tab>('frazioni');
  const [v, setV] = useState<Record<string, string>>({
    n1: '1', d1: '2', n2: '1', d2: '3',
    a: '48', b: '18',
    n: '360',
    part: '12', whole: '80', pct: '15',
    pa: '2', pb: '5', pc: '6',
    // L'unico esempio con la virgola: si scrive nel modo della lingua scelta.
    // Chi legge il campo accetta sia la virgola sia il punto (parseNum).
    value: localizeDecimal('2.5'),
  });
  const [op, setOp] = useState<Op>('+');
  const [pctMode, setPctMode] = useState<'di' | 'quale'>('di');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('m');

  const set = (key: string) => (text: string) => setV((prev) => ({ ...prev, [key]: text }));
  const n = (key: string) => parseNum(v[key] ?? '');

  const computed = useMemo<Computed>(() => compute(), [tab, v, op, pctMode, fromUnit, toUnit]); // eslint-disable-line react-hooks/exhaustive-deps

  function compute(): Computed {
    try {
      if (tab === 'frazioni') {
        const values = [n('n1'), n('d1'), n('n2'), n('d2')];
        if (values.some(Number.isNaN)) return { error: 'arit.fillIntegers' };
        const r = fracOperation(op, { num: n('n1'), den: n('d1') }, { num: n('n2'), den: n('d2') });
        const dec = fracToDecimal(r.result);
        return {
          steps: r.steps,
          summary: [fracToString(r.result), ...(Number.isInteger(r.result.den) && r.result.den !== 1 ? [`≈ ${fmt(dec)}`] : [])],
        };
      }

      if (tab === 'mcd') {
        const a = n('a');
        const b = n('b');
        const g = gcdSteps(a, b);
        const l = lcmSteps(a, b);
        // MCD e mcm cambiano sigla da lingua a lingua (PGCD e PPCM, ggT e kgV,
        // GCD e LCM): la frase intera sta nel dizionario.
        return {
          steps: [...l.steps],
          summary: [
            fill(t('arit.gcdOf'), { a, b, result: g.result }),
            fill(t('arit.lcmOf'), { a, b, result: l.result }),
          ],
        };
      }

      if (tab === 'primi') {
        const x = n('n');
        if (Number.isNaN(x) || !Number.isInteger(x) || x < 1) return { error: 'arit.needPosInt' };
        const f: Solved<number[]> = primeFactorization(x);
        const checks = [2, 3, 4, 5, 6, 9, 10]
          .map((d) => `${d}: ${x % d === 0 ? t('common.yes') : t('common.no')}`)
          .join('  ·  ');
        return {
          steps: [...f.steps, { key: 'arit.s.divisibility', values: { checks } }],
          summary: [
            fill(t(isPrime(x) ? 'arit.isPrime' : 'arit.notPrime'), { n: x }),
            fill(t('arit.factorForm'), { n: x, form: powerForm(f.result) }),
          ],
        };
      }

      if (tab === 'percentuali') {
        if (pctMode === 'di') {
          const pct = n('pct');
          const whole = n('whole');
          if (Number.isNaN(pct) || Number.isNaN(whole)) return { error: 'arit.fillNumbers' };
          const r = percentOf(pct, whole);
          return {
            steps: r.steps,
            summary: [fill(t('arit.pctOfResult'), { percent: fmt(pct), whole: fmt(whole), result: fmt(r.result) })],
          };
        }
        const part = n('part');
        const whole = n('whole');
        if (Number.isNaN(part) || Number.isNaN(whole)) return { error: 'arit.fillNumbers' };
        const r = percentFromParts(part, whole);
        return {
          steps: r.steps,
          summary: [fill(t('arit.pctWhichResult'), { part: fmt(part), percent: fmt(r.result), whole: fmt(whole) })],
        };
      }

      if (tab === 'proporzioni') {
        const a = n('pa');
        const b = n('pb');
        const c = n('pc');
        if ([a, b, c].some(Number.isNaN)) return { error: 'arit.fillAllNumbers' };
        const r = solveProportion(a, b, c);
        return { steps: r.steps, summary: [`x = ${fmt(r.result)}`] };
      }

      // Unità di misura: converto passando dal metro.
      const value = n('value');
      if (Number.isNaN(value)) return { error: 'arit.needNumber' };
      const from = LENGTH.find((u) => u.key === fromUnit)!;
      const to = LENGTH.find((u) => u.key === toUnit)!;
      const result = (value * from.metres) / to.metres;
      const inMetres = value * from.metres;
      return {
        steps: [
          { key: 'arit.s.unit.worth', values: { unit: from.label, metres: fmt(from.metres) } },
          { key: 'arit.s.unit.worth', values: { unit: to.label, metres: fmt(to.metres) } },
          {
            key: 'arit.s.unit.toMetres',
            values: { value: fmt(value), unit: from.label, metres: fmt(from.metres), total: fmt(inMetres) },
          },
          {
            key: 'arit.s.unit.divide',
            values: { unit: to.label, total: fmt(inMetres), metres: fmt(to.metres), result: fmt(result) },
          },
        ],
        summary: [
          fill(t('arit.unitResult'), {
            value: fmt(value),
            from: from.label,
            result: fmt(result),
            to: to.label,
          }),
        ],
      };
      // I motori lanciano la chiave del messaggio, non la frase: la traduce la schermata.
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'common.somethingWrong' };
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ headerShown: true, title: t('arit.title') }} />
      <Title>{t('arit.hub')}</Title>
      <Muted>{t('arit.intro')}</Muted>

      <Chips options={TABS.map((x) => ({ key: x.key, label: t(x.label) }))} value={tab} onChange={setTab} />

      <Card>
        {tab === 'frazioni' ? (
          <>
            <View style={styles.fields}>
              <NumField label={t('arit.f.num1')} value={v.n1} onChangeText={set('n1')} />
              <NumField label={t('arit.f.den1')} value={v.d1} onChangeText={set('d1')} />
            </View>
            <Chips options={OPS} value={op} onChange={setOp} />
            <View style={styles.fields}>
              <NumField label={t('arit.f.num2')} value={v.n2} onChangeText={set('n2')} />
              <NumField label={t('arit.f.den2')} value={v.d2} onChangeText={set('d2')} />
            </View>
          </>
        ) : null}

        {tab === 'mcd' ? (
          <View style={styles.fields}>
            <NumField label={t('arit.f.first')} value={v.a} onChangeText={set('a')} />
            <NumField label={t('arit.f.second')} value={v.b} onChangeText={set('b')} />
          </View>
        ) : null}

        {tab === 'primi' ? <NumField label={t('arit.f.integer')} value={v.n} onChangeText={set('n')} /> : null}

        {tab === 'percentuali' ? (
          <>
            <Chips
              options={[
                { key: 'di', label: t('arit.pct.of') },
                { key: 'quale', label: t('arit.pct.which') },
              ]}
              value={pctMode}
              onChange={setPctMode}
            />
            {pctMode === 'di' ? (
              <View style={styles.fields}>
                <NumField label={t('arit.f.percent')} value={v.pct} onChangeText={set('pct')} />
                <NumField label={t('arit.f.onTotal')} value={v.whole} onChangeText={set('whole')} />
              </View>
            ) : (
              <View style={styles.fields}>
                <NumField label={t('arit.f.part')} value={v.part} onChangeText={set('part')} />
                <NumField label={t('arit.f.total')} value={v.whole} onChangeText={set('whole')} />
              </View>
            )}
          </>
        ) : null}

        {tab === 'proporzioni' ? (
          <>
            <Text style={styles.template}>a : b = c : x</Text>
            <View style={styles.fields}>
              <NumField label="a" value={v.pa} onChangeText={set('pa')} />
              <NumField label="b" value={v.pb} onChangeText={set('pb')} />
              <NumField label="c" value={v.pc} onChangeText={set('pc')} />
            </View>
          </>
        ) : null}

        {tab === 'unita' ? (
          <>
            <NumField label={t('arit.f.value')} value={v.value} onChangeText={set('value')} />
            <Muted>{t('arit.from')}</Muted>
            <Chips options={LENGTH.map((u) => ({ key: u.key, label: u.label }))} value={fromUnit} onChange={setFromUnit} />
            <Muted>{t('arit.to')}</Muted>
            <Chips options={LENGTH.map((u) => ({ key: u.key, label: u.label }))} value={toUnit} onChange={setToUnit} />
          </>
        ) : null}
      </Card>

      {'error' in computed ? (
        <Card>
          <ErrorText>{t(computed.error)}</ErrorText>
        </Card>
      ) : (
        <>
          <ResultBox title={t('common.result')}>
            {computed.summary.map((s, i) => (
              <MathText key={i} style={styles.summary}>
                {s}
              </MathText>
            ))}
          </ResultBox>
          <Card>
            <StepsReveal steps={computed.steps} />
          </Card>
        </>
      )}
    </ScrollView>
  );
}

const useStyles = makeStyles((C) => ({
  container: { padding: 20, gap: 14, backgroundColor: C.bg, minHeight: '100%' },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  template: { fontSize: 18, fontWeight: '700', color: C.text },
  summary: { fontSize: 19, fontWeight: '800', color: C.strong },
}));
