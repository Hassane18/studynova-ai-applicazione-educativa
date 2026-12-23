// Componenti comuni di tutta l'app: stesso aspetto in ogni laboratorio.
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { fill, useT, type Translate } from '../lib/i18n';
import { StepError, type Step } from '../lib/math/numbers';
import { MathText } from './Fraction';
import { makeStyles, usePalette } from '../lib/theme';

// I colori non stanno piu' qui: sono in src/lib/theme.tsx, uno per il tema chiaro
// e uno per lo scuro. Chi ne ha bisogno dentro il disegno li chiede con usePalette();
// dentro un foglio di stile arrivano gia' pronti come parametro C di makeStyles().
export { usePalette, type Palette } from '../lib/theme';

// Converte il testo in numero: accetta sia 2,5 sia 2.5. Vuoto o non valido → NaN.
export function parseNum(text: string): number {
  const t = text.trim().replace(',', '.');
  if (t === '' || t === '-') return NaN;
  return Number(t);
}

export function Card({ children, style }: { children: ReactNode; style?: object }) {
  const styles = useStyles();
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Title({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <Text style={styles.title}>{children}</Text>;
}

export function SectionTitle({ children, icon }: { children: ReactNode; icon?: string }) {
  const styles = useStyles();
  const C = usePalette();
  return (
    <View style={styles.sectionRow}>
      {icon ? <Ionicons name={icon as never} size={18} color={C.muted} /> : null}
      <Text style={styles.sectionText}>{children}</Text>
    </View>
  );
}

export function Muted({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <Text style={styles.muted}>{children}</Text>;
}

export function ErrorText({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <Text style={styles.error}>{children}</Text>;
}

// Selettore a schede: cambia il tipo di esercizio, la materia o la funzione.
export function Chips<T extends string>({
  options,
  value,
  onChange,
  color: coloreScelto,
}: {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  color?: string;
}) {
  const styles = useStyles();
  const C = usePalette();
  const color = coloreScelto ?? C.accent;
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={({ pressed }) => [
              styles.chip,
              on && { backgroundColor: color, borderColor: color },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.chipText, on && styles.chipTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Campo numerico con etichetta. Il tastierino permette il segno meno e la virgola.
export function NumField({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType="numbers-and-punctuation"
        autoCorrect={false}
        accessibilityLabel={label}
      />
    </View>
  );
}

export function Btn({
  label,
  onPress,
  primary,
  color: coloreScelto,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  color?: string;
}) {
  const styles = useStyles();
  const C = usePalette();
  const color = coloreScelto ?? C.accent;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.btn,
        primary && { backgroundColor: color, borderColor: color },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.btnText, primary && styles.btnTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

// Scrive un passaggio nella lingua scelta. Un passo può arrivare come Step (chiave
// più valori, da tradurre) oppure come stringa già scritta, finché tutti i motori
// non portano le chiavi. Dove la frase elenca più cose ({list}), la congiunzione
// « e » la mette qui, perché cambia da lingua a lingua.
export function stepText(step: string | Step, t: Translate): string {
  if (typeof step === 'string') return step;
  const values = step.list
    ? { ...step.values, list: step.list.map(String).join(` ${t('common.and')} `) }
    : (step.values ?? {});
  return fill(t(step.key), values);
}

// Trasforma in testo l'errore lanciato da un motore: i motori lanciano la chiave
// del messaggio, non la frase già scritta, e dove serve anche i valori.
export function errorText(e: unknown, t: Translate): string {
  if (e instanceof StepError) return fill(t(e.key), e.values);
  if (e instanceof Error) return t(e.message);
  return t('common.checkData');
}

// Passaggi che si svelano uno alla volta: lo studente prova a seguirli prima di vedere il successivo.
export function StepsReveal({ steps, color: coloreScelto }: { steps: readonly (string | Step)[]; color?: string }) {
  const styles = useStyles();
  const C = usePalette();
  const color = coloreScelto ?? C.accent;
  const t = useT();
  const [shown, setShown] = useState(0);
  useEffect(() => setShown(0), [steps]);
  const total = steps.length;
  return (
    <View style={styles.steps}>
      <Text style={styles.hint}>{t('steps.hint')}</Text>
      {steps.slice(0, shown).map((s, i) => (
        <MathText key={i} style={styles.step}>{`${i + 1}. ${stepText(s, t)}`}</MathText>
      ))}
      <View style={styles.row}>
        {shown < total ? (
          <Btn
            label={shown === 0 ? t('steps.first') : fill(t('steps.next'), { n: shown, total })}
            onPress={() => setShown((n) => Math.min(total, n + 1))}
            primary
            color={color}
          />
        ) : (
          <Text style={styles.done}>{t('steps.allSeen')}</Text>
        )}
        {shown > 0 && shown < total ? <Btn label={t('steps.showAll')} onPress={() => setShown(total)} /> : null}
      </View>
    </View>
  );
}

export function ResultBox({ title, children, color: coloreScelto }: { title: string; children: ReactNode; color?: string }) {
  const styles = useStyles();
  const C = usePalette();
  const color = coloreScelto ?? C.accentSoft;
  return (
    <View style={[styles.result, { backgroundColor: color }]}>
      <Text style={styles.resultTitle}>{title}</Text>
      {children}
    </View>
  );
}

// Anello di progresso: mostra una percentuale con un arco colorato.
export function ProgressRing({
  percent,
  size = 64,
  stroke = 7,
  color: coloreScelto,
  label,
  textColor: testoScelto,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
  textColor?: string;
}) {
  const styles = useStyles();
  const C = usePalette();
  const color = coloreScelto ?? C.accentText;
  const textColor = testoScelto ?? C.text;
  const p = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 0));
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${(circumference * p) / 100} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.ringLabel}>
        <Text style={[styles.ringText, { fontSize: Math.round(size / 4.2), color: textColor }]}>
          {label ?? `${Math.round(p)}%`}
        </Text>
      </View>
    </View>
  );
}

// Barra di avanzamento orizzontale.
export function ProgressBar({ percent, color: coloreScelto }: { percent: number; color?: string }) {
  const styles = useStyles();
  const C = usePalette();
  const color = coloreScelto ?? C.accent;
  const p = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 0));
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${p}%`, backgroundColor: color }]} />
    </View>
  );
}

// Intestazione colorata di ogni laboratorio, con l'anello di progresso a destra.
export function LabHeader({
  title,
  subtitle,
  icon,
  color,
  done,
  total,
}: {
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  done?: number;
  total?: number;
}) {
  const styles = useStyles();
  const percent = total && total > 0 ? ((done ?? 0) / total) * 100 : 0;
  return (
    <View style={[styles.band, { backgroundColor: color }]}>
      <View style={styles.bandIcon}>
        <Ionicons name={icon as never} size={30} color={color} />
      </View>
      <View style={styles.bandText}>
        <Text style={styles.bandTitle}>{title}</Text>
        <Text style={styles.bandSub} numberOfLines={2}>
          {subtitle}
        </Text>
      </View>
      {total !== undefined ? (
        <View style={styles.bandRing}>
          <ProgressRing
            percent={percent}
            size={58}
            stroke={6}
            color="#FFFFFF"
            textColor="#FFFFFF"
            label={`${done ?? 0}/${total}`}
          />
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((C) => ({
  card: { backgroundColor: C.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border, gap: 10 },
  title: { fontSize: 24, fontWeight: '800', color: C.text },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  sectionText: { fontSize: 18, fontWeight: '700', color: C.text },
  muted: { color: C.muted, fontSize: 14, lineHeight: 20 },
  error: { color: C.error, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  chipText: { color: C.text, fontWeight: '600', fontSize: 14 },
  chipTextOn: { color: C.onAccent },
  field: { flex: 1, minWidth: 96, gap: 4 },
  fieldLabel: { color: C.muted, fontSize: 13, fontWeight: '600' },
  input: {
    backgroundColor: C.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 17,
    color: C.text,
  },
  btn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  btnText: { color: C.text, fontWeight: '700' },
  btnTextPrimary: { color: C.onAccent },
  steps: { gap: 8 },
  hint: { color: C.muted, fontSize: 13, fontStyle: 'italic' },
  step: { fontSize: 15, lineHeight: 22, color: C.body },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  done: { color: C.done, fontWeight: '700' },
  result: { borderRadius: 14, padding: 14, gap: 6 },
  resultTitle: { fontSize: 13, fontWeight: '800', color: C.strong, textTransform: 'uppercase' },
  ringLabel: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  ringText: { fontWeight: '800', color: C.text },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: C.track, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  band: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, padding: 16 },
  bandIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: C.onAccent, alignItems: 'center', justifyContent: 'center' },
  bandText: { flex: 1, gap: 2 },
  bandTitle: { color: C.onAccent, fontSize: 20, fontWeight: '800' },
  bandSub: { color: C.onAccent, fontSize: 13 },
  bandRing: { alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.8 },
}));
