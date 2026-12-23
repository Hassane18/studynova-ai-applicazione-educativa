import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, Chips, ErrorText, Muted, NumField, parseNum, ResultBox, StepsReveal, Title } from '../../components/math/ui';
import { MathText } from '../../components/Fraction';
import { fill, isSingular, useLang } from '../../lib/i18n';
import { fmt, type Solved, type Step } from '../../lib/math/numbers';
import { classicalProbability, frequencyTable, mean, median, mode, parseNumbers } from '../../lib/math/stats';
import { makeStyles } from '../../lib/theme';

type Tab = 'dati' | 'probabilita';

// Scrivo i due tipi invece di lasciarli dedurre: così, nel ramo dell'errore,
// error è una chiave del dizionario e non «stringa oppure niente».
type FreqRow = { value: number; count: number; relative: number };
type DataComputed =
  | {
      values: number[];
      avg: Solved<number>;
      med: Solved<number>;
      mod: Solved<number[]>;
      table: FreqRow[];
      steps: (string | Step)[];
    }
  | { error: string };
type ProbComputed = Solved<{ num: number; den: number; percent: number }> | { error: string };

// Le etichette delle schede sono chiavi del dizionario: il componente le passa a t()
// quando disegna, perché fuori dal componente la lingua scelta non è ancora nota.
const TABS: { key: Tab; label: string }[] = [
  { key: 'dati', label: 'stats.tab.data' },
  { key: 'probabilita', label: 'stats.tab.prob' },
];

export default function StatisticaLab() {
  const styles = useStyles();
  const { lang, t } = useLang();
  const [tab, setTab] = useState<Tab>('dati');
  const [text, setText] = useState('2 4 4 5 7 9 4');
  const [favorable, setFavorable] = useState('3');
  const [total, setTotal] = useState('6');

  // Statistica: media, mediana, moda e tabella delle frequenze.
  const dataResult = useMemo<DataComputed>(() => {
    try {
      const values = parseNumbers(text);
      const avg = mean(values);
      const med = median(values);
      const mod = mode(values);
      const table = frequencyTable(values);
      return {
        values,
        avg,
        med,
        mod,
        table,
        steps: [...avg.steps, ...med.steps, ...mod.steps],
      };
      // I motori lanciano la chiave del messaggio, non la frase: la traduce la schermata.
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'stats.checkData' };
    }
  }, [text]);

  // Probabilità classica: favorevoli ÷ possibili.
  const probResult = useMemo<ProbComputed>(() => {
    try {
      return classicalProbability(parseNum(favorable), parseNum(total));
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'stats.checkNumbers' };
    }
  }, [favorable, total]);

  // Più mode insieme: la congiunzione cambia da lingua a lingua.
  const modeText = (values: number[]): string =>
    values.length === 0 ? t('stats.noMode') : values.map(fmt).join(` ${t('common.and')} `);

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ headerShown: true, title: t('stats.title') }} />
      <Title>{t('stats.hub')}</Title>
      <Muted>{t('stats.intro')}</Muted>

      <Chips options={TABS.map((x) => ({ key: x.key, label: t(x.label) }))} value={tab} onChange={setTab} />

      {tab === 'dati' ? (
        <>
          <Card>
            <Text style={styles.label}>{t('stats.f.data')}</Text>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={setText}
              multiline
              autoCorrect={false}
              accessibilityLabel={t('stats.a11y.data')}
            />
          </Card>

          {'error' in dataResult ? (
            <Card>
              <ErrorText>{t(dataResult.error)}</ErrorText>
            </Card>
          ) : (
            <>
              <ResultBox title={t('stats.results')}>
                <Text style={styles.summary}>{fill(t('stats.mean'), { value: fmt(dataResult.avg.result) })}</Text>
                <Text style={styles.summary}>{fill(t('stats.median'), { value: fmt(dataResult.med.result) })}</Text>
                <Text style={styles.summary}>
                  {fill(t('stats.mode'), { value: modeText(dataResult.mod.result) })}
                </Text>
              </ResultBox>
              <Card>
                <Text style={styles.label}>{t('stats.freqTable')}</Text>
                {dataResult.table.map((r) => (
                  <Text key={r.value} style={styles.row}>
                    {fill(t(isSingular(lang, r.count) ? 'stats.freqRowOne' : 'stats.freqRowMany'), {
                      value: fmt(r.value),
                      count: r.count,
                      percent: fmt(r.relative * 100),
                    })}
                  </Text>
                ))}
              </Card>
              <Card>
                <StepsReveal steps={dataResult.steps} />
              </Card>
            </>
          )}
        </>
      ) : (
        <>
          <Card>
            <View style={styles.fields}>
              <NumField label={t('stats.f.favorable')} value={favorable} onChangeText={setFavorable} />
              <NumField label={t('stats.f.total')} value={total} onChangeText={setTotal} />
            </View>
            <Muted>{t('stats.probExample')}</Muted>
          </Card>

          {'error' in probResult ? (
            <Card>
              <ErrorText>{t(probResult.error)}</ErrorText>
            </Card>
          ) : (
            <>
              <ResultBox title={t('stats.tab.prob')}>
                <MathText style={styles.summary}>
                  {`${probResult.result.num}/${probResult.result.den} = ${fmt(probResult.result.percent)}%`}
                </MathText>
              </ResultBox>
              <Card>
                <StepsReveal steps={probResult.steps} />
              </Card>
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}

const useStyles = makeStyles((C) => ({
  container: { padding: 20, gap: 14, backgroundColor: C.bg, minHeight: '100%' },
  label: { fontSize: 13, fontWeight: '700', color: C.muted },
  input: {
    minHeight: 70,
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    padding: 12,
    fontSize: 17,
    color: C.text,
    textAlignVertical: 'top',
  },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  summary: { fontSize: 18, fontWeight: '800', color: C.strong },
  row: { fontSize: 15, color: C.text, lineHeight: 22 },
}));
