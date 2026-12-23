import { Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { DerivateView, IntegraliView, LimitiView, StudioView } from '../../components/calculus/views';
import { Chips, Muted, Title } from '../../components/ui';
import { useT } from '../../lib/i18n';
import { makeStyles } from '../../lib/theme';

type CTab = 'derivate' | 'integrali' | 'limiti' | 'studio';

// Le etichette sono chiavi del dizionario: il componente le passa a t() quando
// disegna, perché qui, fuori dal componente, la lingua scelta non è ancora nota.
const TABS: { key: CTab; label: string }[] = [
  { key: 'derivate', label: 'calc.tab.der' },
  { key: 'integrali', label: 'calc.tab.int' },
  { key: 'limiti', label: 'calc.tab.lim' },
  { key: 'studio', label: 'calc.tab.study' },
];

// Laboratorio di calcolo: ogni risultato ha i passaggi, che si svelano uno alla volta.
export default function CalcoloLab() {
  const styles = useStyles();
  const t = useT();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<CTab>('derivate');

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ headerShown: true, title: t('calc.title') }} />
      <Title>{t('calc.hub')}</Title>
      <Muted>{t('calc.intro')}</Muted>
      <Chips
        options={TABS.map((x) => ({ key: x.key, label: t(x.label) }))}
        value={tab}
        onChange={setTab}
        color="#7C3AED"
      />
      {tab === 'derivate' ? <DerivateView /> : null}
      {tab === 'integrali' ? <IntegraliView /> : null}
      {tab === 'limiti' ? <LimitiView /> : null}
      {tab === 'studio' ? <StudioView width={width} /> : null}
    </ScrollView>
  );
}

const useStyles = makeStyles((C) => ({
  container: { padding: 20, gap: 14, backgroundColor: C.bg, minHeight: '100%' },
}));
