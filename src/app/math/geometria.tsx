import { Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { CentriView, CostruzioniView, LavagnaView, TrasformazioniView } from '../../components/geometry/views';
import { Chips, Muted, Title } from '../../components/ui';
import { useT } from '../../lib/i18n';
import { makeStyles } from '../../lib/theme';

type GTab = 'lavagna' | 'costruzioni' | 'centri' | 'trasformazioni';

const TAB_KEYS: { key: GTab; label: string }[] = [
  { key: 'lavagna', label: 'geo.board' },
  { key: 'costruzioni', label: 'geo.constructions' },
  { key: 'centri', label: 'geo.centres' },
  { key: 'trasformazioni', label: 'geo.transforms' },
];

// Laboratorio di geometria: la tela è in alto, i pannelli di spiegazione sotto (scorrono da soli).
export default function GeometriaLab() {
  const styles = useStyles();
  const t = useT();
  const { width } = useWindowDimensions();
  const W = Math.min(width - 32, 560);
  const H = Math.round(W * 0.75);
  const [tab, setTab] = useState<GTab>('lavagna');

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: true, title: t('geo.short') }} />
      <Title>{t('geo.title')}</Title>
      <Muted>{t('geo.intro')}</Muted>
      <Chips options={TAB_KEYS.map((x) => ({ key: x.key, label: t(x.label) }))} value={tab} onChange={setTab} color="#2563EB" />
      <View style={styles.content}>
        {tab === 'lavagna' ? <LavagnaView width={W} height={H} /> : null}
        {tab === 'costruzioni' ? <CostruzioniView width={W} height={H} /> : null}
        {tab === 'centri' ? <CentriView width={W} height={H} /> : null}
        {tab === 'trasformazioni' ? <TrasformazioniView width={W} height={H} /> : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles((C) => ({
  root: { flex: 1, padding: 16, gap: 10, backgroundColor: C.bg },
  content: { flex: 1, gap: 10 },
}));
