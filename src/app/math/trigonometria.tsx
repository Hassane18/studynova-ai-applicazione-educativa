import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Card, Chips, ErrorText, Muted, NumField, parseNum, ResultBox, StepsReveal, Title } from '../../components/math/ui';
import { useT } from '../../lib/i18n';
import { solveRightTriangle, type TriangleMode } from '../../lib/math/trig';
import { localizeDecimal } from '../../lib/math/numbers';
import { makeStyles } from '../../lib/theme';

// Le etichette sono chiavi del dizionario: il componente le passa a t() quando disegna,
// perché qui, fuori dal componente, la lingua scelta non è ancora nota.
const MODES: { key: TriangleMode; label: string }[] = [
  { key: 'ipotenusa-angolo', label: 'trig.mode.hypAngle' },
  { key: 'cateti', label: 'trig.mode.legs' },
  { key: 'cateto-angolo', label: 'trig.mode.legAngle' },
];

const EXAMPLES: Record<TriangleMode, Record<string, string>> = {
  'ipotenusa-angolo': { c: '10', alpha: '30' },
  cateti: { a: '3', b: '4' },
  'cateto-angolo': { a: '5', alpha: '30' },
};

const FIELDS: Record<TriangleMode, { key: string; label: string }[]> = {
  'ipotenusa-angolo': [
    { key: 'c', label: 'trig.f.hyp' },
    { key: 'alpha', label: 'trig.f.angle' },
  ],
  cateti: [
    { key: 'a', label: 'trig.f.legA' },
    { key: 'b', label: 'trig.f.legB' },
  ],
  'cateto-angolo': [
    { key: 'a', label: 'trig.f.legAOpp' },
    { key: 'alpha', label: 'trig.f.angle' },
  ],
};

const f2 = (x: number): string => localizeDecimal((Math.round(x * 100) / 100).toFixed(2));

export default function TrigonometriaLab() {
  const styles = useStyles();
  const t = useT();
  const [mode, setMode] = useState<TriangleMode>('ipotenusa-angolo');
  const [values, setValues] = useState<Record<TriangleMode, Record<string, string>>>(EXAMPLES);
  const current = values[mode];

  const computed = useMemo(() => {
    try {
      const parsed: Record<string, number> = {};
      for (const f of FIELDS[mode]) {
        const n = parseNum(current[f.key] ?? '');
        if (Number.isNaN(n)) return { error: 'trig.fillNumbers' } as const;
        parsed[f.key] = n;
      }
      return solveRightTriangle(mode, parsed);
    } catch (e) {
      // Il motore lancia la chiave del messaggio, non la frase: la traduce la schermata.
      return { error: e instanceof Error ? e.message : 'common.checkData' } as const;
    }
    // Ricalcolo solo quando cambiano la scheda o i valori della scheda.
  }, [mode, JSON.stringify(current)]); // eslint-disable-line react-hooks/exhaustive-deps

  function setField(key: string, text: string) {
    setValues((prev) => ({ ...prev, [mode]: { ...prev[mode], [key]: text } }));
  }

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ headerShown: true, title: t('trig.title') }} />
      <Title>{t('trig.hub')}</Title>
      <Muted>{t('trig.intro')}</Muted>

      <Chips options={MODES.map((m) => ({ key: m.key, label: t(m.label) }))} value={mode} onChange={setMode} />

      <Card>
        {FIELDS[mode].map((f) => (
          <NumField
            key={f.key}
            label={t(f.label)}
            value={current[f.key] ?? ''}
            onChangeText={(text) => setField(f.key, text)}
          />
        ))}
        <Muted>{t('trig.fieldsHint')}</Muted>
      </Card>

      {'error' in computed ? (
        <Card>
          <ErrorText>{t(computed.error)}</ErrorText>
        </Card>
      ) : (
        <>
          <ResultBox title={t('common.result')}>
            <Text style={styles.summary}>a = {f2(computed.result.a)}   b = {f2(computed.result.b)}</Text>
            <Text style={styles.summary}>c = {f2(computed.result.c)}</Text>
            <Text style={styles.summary}>
              α = {f2(computed.result.alpha)}°   β = {f2(computed.result.beta)}°
            </Text>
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
  summary: { fontSize: 18, fontWeight: '800', color: C.strong },
}));
