// La calcolatrice della scheda Esercizi di matematica.
//
// Due scelte spiegano come è fatta.
//
// 1) È una finestra sovrapposta (Modal), non una schermata nuova. Una schermata
//    nuova smonterebbe l'esercizio, e le risposte già scritte andrebbero perse.
//    Così invece l'esercizio resta montato sotto: si riapre esattamente dov'era.
// 2) Il calcolo non è qui. Sta in src/lib/math/calculator.ts, dove i test lo
//    controllano. Qui c'è soltanto il disegno e i tasti.
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useLang } from '../../lib/i18n';
import {
  EMPTY_CALC,
  displayExpr,
  pressKey,
  recall,
  type CalcKey,
  type CalcState,
} from '../../lib/math/calculator';
import { makeStyles, useAccent } from '../../lib/theme';
import { usePalette } from '../ui';

// Lo stesso accostamento che usa LanguageProvider per i numeri dell'app: in
// italiano e in francese la virgola, nello svizzero tedesco e in inglese il punto.
// È scritto qui e non importato perché il modulo delle lingue non lo espone, e
// questa funzionalità non deve modificare file che funzionano già.
const SEPARATORE: Record<string, string> = { it: ',', fr: ',', de: '.', en: '.' };

type KeyKind = 'digit' | 'operator' | 'utility' | 'equals' | 'func' | 'angle';
type KeyDef = { k: CalcKey; label: string; kind: KeyKind; wide?: boolean; icon?: string; voice?: string };

// Disposizione classica: le cifre al centro, gli operatori nella colonna a
// destra, i tasti di servizio in alto. Chi ha già usato una calcolatrice non
// deve imparare niente.
function keypad(sep: string): KeyDef[][] {
  return [
    [
      { k: 'clear', label: 'C', kind: 'utility', voice: 'calcTool.voice.clear' },
      { k: 'open', label: '(', kind: 'utility' },
      { k: 'close', label: ')', kind: 'utility' },
      { k: 'back', label: '⌫', kind: 'utility', icon: 'backspace-outline', voice: 'calcTool.voice.back' },
    ],
    [
      { k: 'root', label: '√', kind: 'operator', voice: 'calcTool.voice.root' },
      { k: 'pct', label: '%', kind: 'operator', voice: 'calcTool.voice.pct' },
      { k: 'ans', label: 'ANS', kind: 'operator', voice: 'calcTool.voice.ans' },
      { k: 'div', label: '÷', kind: 'operator', voice: 'calcTool.voice.div' },
    ],
    [
      { k: '7', label: '7', kind: 'digit' },
      { k: '8', label: '8', kind: 'digit' },
      { k: '9', label: '9', kind: 'digit' },
      { k: 'mul', label: '×', kind: 'operator', voice: 'calcTool.voice.mul' },
    ],
    [
      { k: '4', label: '4', kind: 'digit' },
      { k: '5', label: '5', kind: 'digit' },
      { k: '6', label: '6', kind: 'digit' },
      { k: 'sub', label: '−', kind: 'operator', voice: 'calcTool.voice.sub' },
    ],
    [
      { k: '1', label: '1', kind: 'digit' },
      { k: '2', label: '2', kind: 'digit' },
      { k: '3', label: '3', kind: 'digit' },
      { k: 'add', label: '+', kind: 'operator', voice: 'calcTool.voice.add' },
    ],
    [
      { k: '0', label: '0', kind: 'digit', wide: true },
      { k: 'dec', label: sep, kind: 'digit' },
      { k: 'equals', label: '=', kind: 'equals', voice: 'calcTool.voice.equals' },
    ],
  ];
}

// La fila di tasti in più della modalità scientifica. Sta SOPRA la tastiera
// semplice, che non cambia di un pixel: la modalità scientifica aggiunge,
// non sostituisce. Cinque colonne invece di quattro, come sul telefono, perché
// i nomi delle funzioni sono lunghi e ci vuole respiro.
function sciPad(deg: boolean): KeyDef[][] {
  return [
    [
      { k: 'sq', label: 'x²', kind: 'func', voice: 'calcTool.voice.sq' },
      { k: 'cube', label: 'x³', kind: 'func', voice: 'calcTool.voice.cube' },
      { k: 'pow', label: 'xʸ', kind: 'func', voice: 'calcTool.voice.pow' },
      { k: 'exp', label: 'eˣ', kind: 'func', voice: 'calcTool.voice.exp' },
      { k: 'ten', label: '10ˣ', kind: 'func', voice: 'calcTool.voice.ten' },
    ],
    [
      { k: 'inv', label: '1/x', kind: 'func', voice: 'calcTool.voice.inv' },
      { k: 'cbrt', label: '∛x', kind: 'func', voice: 'calcTool.voice.cbrt' },
      { k: 'rootY', label: 'ʸ√x', kind: 'func', voice: 'calcTool.voice.rootY' },
      { k: 'ln', label: 'ln', kind: 'func' },
      { k: 'log', label: 'log₁₀', kind: 'func', voice: 'calcTool.voice.log' },
    ],
    [
      { k: 'sin', label: 'sin', kind: 'func' },
      { k: 'cos', label: 'cos', kind: 'func' },
      { k: 'tan', label: 'tan', kind: 'func' },
      { k: 'pi', label: 'π', kind: 'func', voice: 'calcTool.voice.pi' },
      { k: 'euler', label: 'e', kind: 'func', voice: 'calcTool.voice.euler' },
    ],
    [
      { k: 'sinh', label: 'sinh', kind: 'func' },
      { k: 'cosh', label: 'cosh', kind: 'func' },
      { k: 'tanh', label: 'tanh', kind: 'func' },
      { k: 'fact', label: 'x!', kind: 'func', voice: 'calcTool.voice.fact' },
      // Mostra il modo attivo, non quello in cui si passerebbe: così non c'è
      // da indovinare se DEG vuol dire « sono in gradi » o « vai in gradi ».
      { k: 'angle', label: deg ? 'DEG' : 'RAD', kind: 'angle', voice: 'calcTool.voice.angle' },
    ],
  ];
}

// Il pulsante che apre la calcolatrice: resta fermo in basso a destra mentre
// l'esercizio scorre, così si raggiunge in qualsiasi momento.
export function CalculatorButton({ onPress, color }: { onPress: () => void; color: string }) {
  const styles = useStyles();
  const { t } = useLang();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('calcTool.open')}
      testID="calc-fab"
      style={({ pressed }) => [styles.fab, { backgroundColor: color }, pressed && styles.fabPressed]}
    >
      <Ionicons name="calculator-outline" size={26} color="#FFFFFF" />
    </Pressable>
  );
}

export function Calculator({
  visible,
  onClose,
  color,
}: {
  visible: boolean;
  onClose: () => void;
  color: string;
}) {
  const styles = useStyles();
  const C = usePalette();
  const tinta = useAccent(color);
  const { lang, t } = useLang();
  const sep = SEPARATORE[lang] ?? '.';
  // Lo stato resta qui: chiudendo e riaprendo si ritrova il calcolo a metà.
  const [state, setState] = useState<CalcState>(EMPTY_CALC);
  const [sci, setSci] = useState(false);

  const premi = (k: CalcKey) => setState((prev) => pressKey(prev, k));
  const righe = sci ? [...sciPad(state.deg), ...keypad(sep)] : keypad(sep);

  // I tasti si restringono quando sono tanti, invece di uscire dallo schermo.
  // In modalità semplice su un telefono normale il conto dà 54, cioè esattamente
  // la misura di prima: la tastiera che conosci non cambia di un pixel.
  const { height } = useWindowDimensions();
  const nRighe = righe.length;
  // Su uno schermo corto, in scientifica, la riga di aiuto lascia il posto ai
  // tasti: dieci file di tasti servono più di tre righe di spiegazione, e una
  // fila di tasti che si vede a metà è peggio di un consiglio in meno.
  const mostraNota = !sci || height >= 700;
  const fuoriTastiera = mostraNota ? 212 : 168;
  const perTasti = height * 0.9 - fuoriTastiera - (nRighe - 1) * 8;
  const altezza = Math.max(34, Math.min(54, Math.floor(perTasti / nRighe)));
  const corpo = altezza >= 48 ? 22 : altezza >= 42 ? 20 : 18;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={Platform.OS === 'web' ? 'fade' : 'slide'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        {/* Toccare fuori chiude: è il gesto che tutti si aspettano. Per chi usa
            un lettore di schermo questo strato non esiste: il modo di chiudere
            è il pulsante qui sotto, e due « Chiudi » di fila confonderebbero. */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        <View style={styles.panel} testID="calc-panel">
          <View style={styles.handleRow}>
            <Text style={styles.panelTitle} numberOfLines={1}>{t('calcTool.title')}</Text>
            <Pressable
              onPress={() => setSci((v) => !v)}
              accessibilityRole="button"
              accessibilityState={{ selected: sci }}
              accessibilityLabel={t('calcTool.scientific')}
              testID="calc-mode"
              style={({ pressed }) => [
                styles.modeChip,
                sci && { backgroundColor: C.accentSoft, borderColor: C.accentSoft },
                pressed && styles.fabPressed,
              ]}
            >
              <Text style={[styles.modeText, sci && { color: tinta }]}>
                {sci ? t('calcTool.scientific') : t('calcTool.basic')}
              </Text>
            </Pressable>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              testID="calc-dismiss"
              style={({ pressed }) => [styles.closeBtn, pressed && styles.fabPressed]}
            >
              <Ionicons name="close" size={22} color={C.muted} />
            </Pressable>
          </View>

          <View style={styles.display}>
            <Text style={styles.expr} numberOfLines={2} adjustsFontSizeToFit testID="calc-expr">
              {state.expr === '' ? ' ' : displayExpr(state.expr, sep)}
            </Text>
            {sci ? (
              <Text style={[styles.angleTag, { color: tinta }]} testID="calc-angletag">
                {state.deg ? 'DEG' : 'RAD'}
              </Text>
            ) : null}
            {state.errorKey ? (
              <Text style={styles.error} testID="calc-error">{t(state.errorKey)}</Text>
            ) : (
              <Text style={[styles.result, { color: state.result ? C.text : C.faint }]} numberOfLines={1} adjustsFontSizeToFit testID="calc-result">
                {state.result ? (sep === '.' ? state.result : state.result.split('.').join(sep)) : '0'}
              </Text>
            )}
          </View>

          {state.history.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.history}
              keyboardShouldPersistTaps="always"
            >
              {state.history.map((h, i) => (
                <Pressable
                  key={`${i}-${h.expr}`}
                  onPress={() => setState((prev) => recall(prev, i))}
                  accessibilityRole="button"
                  accessibilityLabel={`${t('calcTool.reuse')} ${displayExpr(h.expr, sep)}`}
                  style={({ pressed }) => [styles.historyChip, pressed && styles.fabPressed]}
                >
                  <Text style={styles.historyText}>
                    {displayExpr(h.expr, sep)} = {sep === '.' ? h.result : h.result.split('.').join(sep)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : mostraNota ? (
            <Text style={styles.note} numberOfLines={2}>{t(sci ? 'calcTool.sciNote' : 'calcTool.pctNote')}</Text>
          ) : null}

          <ScrollView
            style={styles.padScroll}
            contentContainerStyle={styles.pad}
            showsVerticalScrollIndicator={false}
            bounces={false}
            keyboardShouldPersistTaps="always"
          >
            {righe.map((riga, i) => (
              <View key={i} style={styles.padRow}>
                {riga.map((tasto) => {
                  const operatore = tasto.kind === 'operator';
                  const servizio = tasto.kind === 'utility';
                  const uguale = tasto.kind === 'equals';
                  const funzione = tasto.kind === 'func';
                  const angolo = tasto.kind === 'angle';
                  return (
                    <Pressable
                      key={tasto.k}
                      onPress={() => premi(tasto.k)}
                      accessibilityRole="button"
                      accessibilityLabel={tasto.voice ? t(tasto.voice) : tasto.label}
                      testID={`calc-${tasto.k}`}
                      style={({ pressed }) => [
                        styles.key,
                        { height: altezza },
                        tasto.wide && styles.keyWide,
                        operatore && { backgroundColor: C.accentSoft, borderColor: C.accentSoft },
                        servizio && { backgroundColor: C.surfaceOff },
                        funzione && { backgroundColor: C.surfaceOff },
                        angolo && { backgroundColor: C.accentSoft, borderColor: C.accentSoft },
                        uguale && { backgroundColor: color, borderColor: color },
                        pressed && styles.keyPressed,
                      ]}
                    >
                      {tasto.icon ? (
                        <Ionicons name={tasto.icon as 'close'} size={22} color={C.text} />
                      ) : (
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.keyText,
                            { fontSize: corpo },
                            operatore && { color: tinta, fontWeight: '800' },
                            uguale && styles.keyTextEquals,
                            funzione && styles.keyTextFunc,
                            angolo && [styles.keyTextAngle, { color: tinta }],
                            tasto.k === 'ans' && styles.keyTextSmall,
                          ]}
                        >
                          {tasto.label}
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((C) => ({
  // Il pulsante galleggiante. Sta sopra al contenuto che scorre, in basso a
  // destra, dove il pollice arriva senza spostare la mano.
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabPressed: { opacity: 0.7 },

  // Sul telefono il pannello si appoggia in basso come una tastiera; su tablet e
  // computer resta della stessa larghezza, centrato, invece di allargarsi.
  overlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  // Scurisce quanto basta a mettere in risalto il pannello, ma non tanto da
  // nascondere la domanda dell'esercizio: mentre si calcola si deve poterla
  // ancora leggere, sopra la calcolatrice.
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.32)' },
  panel: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: C.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 22,
    gap: 10,
    maxHeight: '94%',
  },
  handleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: C.surfaceOff,
    borderWidth: 1,
    borderColor: C.border,
  },
  modeText: { fontSize: 13, fontWeight: '800', color: C.muted },
  angleTag: { position: 'absolute', left: 14, bottom: 10, fontSize: 12, fontWeight: '800', letterSpacing: 0.6 },
  panelTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: C.muted, textTransform: 'uppercase' },
  closeBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surfaceOff },

  display: {
    backgroundColor: C.bg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 2,
    minHeight: 78,
    justifyContent: 'center',
  },
  expr: { fontSize: 17, color: C.muted, textAlign: 'right', minHeight: 22 },
  result: { fontSize: 34, fontWeight: '800', textAlign: 'right' },
  error: { fontSize: 15, color: C.error, fontWeight: '700', textAlign: 'right' },

  history: { gap: 8, paddingVertical: 2, paddingRight: 4 },
  historyChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: C.surfaceOff,
    borderWidth: 1,
    borderColor: C.border,
  },
  historyText: { fontSize: 13, color: C.body, fontWeight: '600' },
  note: { fontSize: 12.5, color: C.faint, lineHeight: 18 },

  padScroll: { flexShrink: 1 },
  pad: { gap: 8 },
  padRow: { flexDirection: 'row', gap: 8 },
  key: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
  },
  keyWide: { flex: 2 },
  keyPressed: { opacity: 0.6 },
  keyText: { fontSize: 22, fontWeight: '700', color: C.text },
  // I nomi delle funzioni sono parole, non cifre: vogliono un corpo più piccolo,
  // altrimenti « sinh » non ci sta nel tasto.
  keyTextFunc: { fontSize: 15, fontWeight: '700' },
  keyTextAngle: { fontSize: 14, fontWeight: '800', letterSpacing: 0.5 },
  keyTextSmall: { fontSize: 14, fontWeight: '800' },
  keyTextEquals: { color: '#FFFFFF', fontWeight: '800' },
}));
