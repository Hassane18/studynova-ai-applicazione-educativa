import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, Chips, ErrorText, Muted, NumField, parseNum, ResultBox, StepsReveal, Title } from '../../components/math/ui';
import { MathText } from '../../components/Fraction';
import { fill, useT, type Translate } from '../../lib/i18n';
import { solveLinear, solveLinearBoth, solveQuadratic, solveSystem } from '../../lib/math/equations';
import { fmt, fracToDecimal, fracToString, type Step } from '../../lib/math/numbers';
import { makeStyles } from '../../lib/theme';

type Tab = 'lineare' | 'lineareDueLati' | 'quadratica' | 'sistema';
type Values = Record<string, string>;

// Le etichette sono chiavi del dizionario: il componente le passa a t() quando
// disegna, perché qui, fuori dal componente, la lingua scelta non è ancora nota.
const TABS: { key: Tab; label: string }[] = [
  { key: 'lineare', label: 'alg.tab.lin' },
  { key: 'lineareDueLati', label: 'alg.tab.both' },
  { key: 'quadratica', label: 'alg.tab.quad' },
  { key: 'sistema', label: 'alg.tab.sys' },
];

// Campi di ogni scheda, con i valori di partenza (un esempio già pronto da provare).
const FIELDS: Record<Tab, { key: string; label: string }[]> = {
  lineare: [
    { key: 'a', label: 'alg.f.aX' },
    { key: 'b', label: 'alg.f.b' },
    { key: 'c', label: 'alg.f.cAfterEq' },
  ],
  lineareDueLati: [
    { key: 'a', label: 'alg.f.aLeft' },
    { key: 'b', label: 'alg.f.b' },
    { key: 'c', label: 'alg.f.cRight' },
    { key: 'd', label: 'alg.f.d' },
  ],
  quadratica: [
    { key: 'a', label: 'alg.f.aX2' },
    { key: 'b', label: 'alg.f.bX' },
    { key: 'c', label: 'alg.f.c' },
  ],
  sistema: [
    { key: 'a1', label: 'alg.f.a1' },
    { key: 'b1', label: 'alg.f.b1' },
    { key: 'c1', label: 'alg.f.c1' },
    { key: 'a2', label: 'alg.f.a2' },
    { key: 'b2', label: 'alg.f.b2' },
    { key: 'c2', label: 'alg.f.c2' },
  ],
};

const DEFAULTS: Record<Tab, Values> = {
  lineare: { a: '2', b: '3', c: '11' },
  lineareDueLati: { a: '3', b: '1', c: '1', d: '5' },
  quadratica: { a: '1', b: '-5', c: '6' },
  sistema: { a1: '1', b1: '1', c1: '3', a2: '1', b2: '-1', c2: '1' },
};

// Le formule sono notazione: uguali in tutte le lingue. Solo la congiunzione del
// sistema cambia, e viene dal dizionario.
const TEMPLATE: Record<Exclude<Tab, 'sistema'>, string> = {
  lineare: 'a·x + b = c',
  lineareDueLati: 'a·x + b = c·x + d',
  quadratica: 'a·x² + b·x + c = 0',
};

const templateOf = (tab: Tab, t: Translate): string =>
  tab === 'sistema'
    ? `a₁·x + b₁·y = c₁   ${t('common.and')}   a₂·x + b₂·y = c₂`
    : TEMPLATE[tab];

type Computed = { steps: (string | Step)[]; summary: string[] } | { error: string };

// Calcola il risultato e i passaggi per la scheda scelta.
function solve(tab: Tab, values: Values, t: Translate): Computed {
  try {
    const n = (k: string) => parseNum(values[k] ?? '');
    const keys = Object.keys(values);
    if (keys.some((k) => Number.isNaN(n(k)))) return { error: 'alg.fillNumbers' };

    if (tab === 'lineare') {
      const r = solveLinear(n('a'), n('b'), n('c'));
      const dec = fracToDecimal(r.result);
      const summary = [`x = ${fracToString(r.result)}`];
      if (!Number.isInteger(dec)) summary.push(`≈ ${fmt(dec)}`);
      return { steps: r.steps, summary };
    }

    if (tab === 'lineareDueLati') {
      const r = solveLinearBoth(n('a'), n('b'), n('c'), n('d'));
      if (r.result.kind === 'unica') return { steps: r.steps, summary: [`x = ${fracToString(r.result.x)}`] };
      if (r.result.kind === 'infinite') return { steps: r.steps, summary: [t('alg.infiniteIdentity')] };
      return { steps: r.steps, summary: [t('alg.noSolution')] };
    }

    if (tab === 'quadratica') {
      const r = solveQuadratic(n('a'), n('b'), n('c'));
      const { kind, roots } = r.result;
      if (kind === 'due') return { steps: r.steps, summary: [`x₁ = ${fmt(roots[0])}`, `x₂ = ${fmt(roots[1])}`] };
      if (kind === 'uno') return { steps: r.steps, summary: [fill(t('alg.onlySolution'), { value: fmt(roots[0]) })] };
      return { steps: r.steps, summary: [t('alg.noRealSolution')] };
    }

    const r = solveSystem(n('a1'), n('b1'), n('c1'), n('a2'), n('b2'), n('c2'));
    if (r.result.kind === 'unica') {
      return {
        steps: r.steps,
        summary: [`x = ${fracToString(r.result.x)}`, `y = ${fracToString(r.result.y)}`],
      };
    }
    if (r.result.kind === 'infinite') return { steps: r.steps, summary: [t('alg.infinite')] };
    return { steps: r.steps, summary: [t('alg.noSolution')] };
    // I motori lanciano la chiave del messaggio, non la frase: la traduce la schermata.
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'common.somethingWrong' };
  }
}

export default function AlgebraLab() {
  const styles = useStyles();
  const t = useT();
  const [tab, setTab] = useState<Tab>('lineare');
  const [all, setAll] = useState<Record<Tab, Values>>(DEFAULTS);
  const values = all[tab];
  const valuesKey = JSON.stringify(values);

  const computed = useMemo(() => solve(tab, values, t), [tab, valuesKey, t]); // eslint-disable-line react-hooks/exhaustive-deps

  function setField(key: string, text: string) {
    setAll((prev) => ({ ...prev, [tab]: { ...prev[tab], [key]: text } }));
  }

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ headerShown: true, title: t('alg.title') }} />
      <Title>{t('alg.hub')}</Title>
      <Muted>{t('alg.intro')}</Muted>

      <Chips options={TABS.map((x) => ({ key: x.key, label: t(x.label) }))} value={tab} onChange={setTab} />

      <Card>
        <Text style={styles.template}>{templateOf(tab, t)}</Text>
        <View style={styles.fields}>
          {FIELDS[tab].map((f) => (
            <NumField
              key={f.key}
              label={t(f.label)}
              value={values[f.key] ?? ''}
              onChangeText={(text) => setField(f.key, text)}
            />
          ))}
        </View>
        <Muted>{t('alg.fieldsHint')}</Muted>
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
  template: { fontSize: 18, fontWeight: '700', color: C.text },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  summary: { fontSize: 20, fontWeight: '800', color: C.strong },
}));
