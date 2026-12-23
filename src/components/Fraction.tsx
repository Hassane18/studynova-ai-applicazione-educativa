// Frazioni scritte come sui libri: numeratore sopra, linea, denominatore sotto.
// La regola su che cosa sia una frazione sta in un posto solo, src/lib/math/fractions.ts,
// così lo schermo e la scheda stampata non possono andare d'accordo a metà.
import { Fragment, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import { useT } from '../lib/i18n';
import { hasFraction, splitFractions } from '../lib/math/fractions';
import { haFigure, nomeFiguraDiRiga, senzaFigure } from '../lib/geometry/figure';
import { Figura } from './geometry/Figura';
import { usePalette } from '../lib/theme';

export { hasFraction };

// Una frazione impilata. Prende dallo stile del testo intorno la dimensione e il
// colore, così resta coerente con il posto in cui si trova senza che si debba
// ripetere lo stile a ogni uso.
export function Fraction({
  num,
  den,
  style,
}: {
  num: string;
  den: string;
  style?: StyleProp<TextStyle>;
}) {
  const t = useT();
  const C = usePalette();
  const piatto = StyleSheet.flatten(style) ?? {};
  const corpo = typeof piatto.fontSize === 'number' ? piatto.fontSize : 15;
  // Se chi ci sta intorno non dice di che colore scrivere, si usa quello del tema:
  // così la frazione non resta nera su fondo scuro.
  const colore = typeof piatto.color === 'string' ? piatto.color : C.body;

  // Le cifre stanno un po' più piccole del testo intorno, come nei libri.
  const corpoCifre = Math.max(10, Math.round(corpo * 0.86));
  const spessore = Math.max(1, Math.round(corpo / 14));

  const stileCifra: TextStyle = {
    fontSize: corpoCifre,
    lineHeight: Math.round(corpoCifre * 1.15),
    color: colore,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 1.5,
  };

  return (
    <View style={stili.frazione} accessibilityLabel={`${num} ${t('common.over')} ${den}`}>
      <Text style={stileCifra} allowFontScaling={false}>
        {num}
      </Text>
      <View style={[stili.linea, { height: spessore, backgroundColor: colore }]} />
      <Text style={stileCifra} allowFontScaling={false}>
        {den}
      </Text>
    </View>
  );
}

// Un testo che può contenere frazioni. Le righe senza frazioni restano un <Text>
// identico a prima: il testo scorre e va a capo come ha sempre fatto, e solo le
// righe con una frazione passano per il disegno in colonne.
export function MathText({
  children,
  style,
  selectable,
  numberOfLines,
}: {
  children: string;
  style?: StyleProp<TextStyle>;
  selectable?: boolean;
  numberOfLines?: number;
}) {
  // Un testo senza frazioni e senza disegni resta esattamente quello che era:
  // un <Text>, che scorre e va a capo come ha sempre fatto.
  const conFigure = haFigure(children ?? '');
  if (!children || (!hasFraction(children) && !conFigure)) {
    return (
      <Text style={style} selectable={selectable} numberOfLines={numberOfLines}>
        {children}
      </Text>
    );
  }

  // Un'anteprima tagliata resta su una riga sola, come faceva numberOfLines.
  // Lì i disegni non entrano: una figura larga quanto lo schermo non sta in
  // una riga sola, quindi il segnaposto viene tolto e resta il testo.
  if (numberOfLines) {
    const piatto = (conFigure ? senzaFigure(children) : children).replace(/\n+/g, ' ');
    if (!hasFraction(piatto)) {
      return (
        <Text style={style} selectable={selectable} numberOfLines={numberOfLines}>
          {piatto}
        </Text>
      );
    }
    return <View style={[stili.riga, stili.taglio]}>{pezzi(piatto, style, 1)}</View>;
  }

  return (
    <View>
      {children.split('\n').map((riga, i) => {
        // Una riga che contiene solo [fig:nome] diventa il disegno corrispondente.
        const nomeFigura = nomeFiguraDiRiga(riga);
        if (nomeFigura) return <Figura key={i} nome={nomeFigura} />;
        return hasFraction(riga) ? (
          <View key={i} style={stili.riga}>
            {pezzi(riga, style)}
          </View>
        ) : (
          <Text key={i} style={style} selectable={selectable}>
            {riga}
          </Text>
        );
      })}
    </View>
  );
}

// Disegna i pezzi di una riga: il testo come testo, le frazioni impilate.
// Lo stile del testo intorno viaggia con i pezzi, così la frazione sa come vestirsi.
//
// Il testo viene spezzato parola per parola, e non in blocchi. È il punto delicato:
// una riga con una frazione è una fila di elementi affiancati, e un blocco intero
// va a capo tutto insieme — la frase si spezzerebbe dopo ogni frazione. Parola per
// parola invece il testo va a capo dove andrebbe a capo normalmente. Gli spazi
// restano quelli scritti nel testo, così niente si avvicina o si allontana.
function pezzi(riga: string, style?: StyleProp<TextStyle>, righe?: number): ReactNode {
  const out: ReactNode[] = [];
  let k = 0;
  for (const pezzo of splitFractions(riga)) {
    if (pezzo.kind === 'frac') {
      out.push(<Fraction key={k++} num={pezzo.num} den={pezzo.den} style={style} />);
      continue;
    }
    // Un'anteprima tagliata resta un blocco solo: deve stare su una riga sola.
    if (righe) {
      out.push(
        <Text key={k++} style={[style, stili.testo]} numberOfLines={righe}>
          {pezzo.text}
        </Text>,
      );
      continue;
    }
    for (const parola of pezzo.text.match(/\s+|\S+/g) ?? []) {
      out.push(
        <Text key={k++} style={style}>
          {parola}
        </Text>,
      );
    }
  }
  return out;
}

const stili = StyleSheet.create({
  frazione: { alignItems: 'center', justifyContent: 'center', marginHorizontal: 2 },
  linea: { alignSelf: 'stretch', marginVertical: 1.5, borderRadius: 1 },
  riga: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  testo: { flexShrink: 1 },
  taglio: { flexWrap: 'nowrap', overflow: 'hidden' },
});
