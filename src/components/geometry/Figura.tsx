// Disegna sullo schermo una figura del catalogo, con react-native-svg.
//
// È un SVG vero: niente immagini, niente pixel. Resta nitido a qualunque
// dimensione, pesa poche centinaia di byte e si adatta da solo alla larghezza
// che trova, dal telefono al computer.
//
// I colori arrivano dal tema, non dalla figura: la stessa figura si legge bene
// sul chiaro e sullo scuro senza essere ridisegnata.
import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon, Polyline, Text as SvgText } from 'react-native-svg';
import { useT } from '../../lib/i18n';
import { espandi, figura, type PrimBase, type Tinta } from '../../lib/geometry/figure';
import { adaptAccent, makeStyles, usePalette, useTheme } from '../../lib/theme';
// I due cataloghi si registrano quando il modulo viene caricato.
import '../../lib/geometry/figureCatalogo';
import '../../lib/geometry/figureSolidi';
import '../../lib/geometry/figureEsercizi';
import '../../lib/geometry/figurePiano';
import '../../lib/geometry/figurePianoEsercizi';
import '../../lib/geometry/figureChimica';
import '../../lib/geometry/figureBiologia';
import '../../lib/geometry/figureFisica';
import '../../lib/geometry/figureNumeri';
import '../../lib/geometry/figureMisure';
import '../../lib/geometry/figureRapporti';
import '../../lib/geometry/figureEquazioni';
import '../../lib/geometry/figureStatistica';
import '../../lib/geometry/figureGeografia';
import '../../lib/geometry/figureStoria';
import '../../lib/geometry/figureInformatica';
import '../../lib/geometry/figureScienze';
import '../../lib/geometry/figureEconomia';
import '../../lib/geometry/figureCivica';
import '../../lib/geometry/figureMusica';
import '../../lib/geometry/figureElementi';
import '../../lib/geometry/figureSecondoGrado';
import '../../lib/geometry/figureEquazioniLiceo';
import '../../lib/geometry/figureFunzioni';
import '../../lib/geometry/figureInsiemi';
import '../../lib/geometry/figureCalcoloAlgebrico';
import '../../lib/geometry/figureStatisticaLiceo';
import '../../lib/geometry/figureGeometriaEuclidea';
import '../../lib/geometry/figureTrigonometria';
import '../../lib/geometry/figureEsponenziali';
import '../../lib/geometry/figureVettori';
import '../../lib/geometry/figureProbabilita';
import '../../lib/geometry/figureAnalisi';
import '../../lib/geometry/figureVariabili';
import '../../lib/geometry/figureSpazio';
import '../../lib/geometry/figureDerivate';
import '../../lib/geometry/figureIntegrali';
import '../../lib/geometry/figureNormale';
import '../../lib/geometry/figureDisegno';
import '../../lib/geometry/figureFisicaP1';
import '../../lib/geometry/figureFisicaP2';
import '../../lib/geometry/figureFisicaP3';
import '../../lib/geometry/figureFisicaP4';
import '../../lib/geometry/figureFisicaP5';
import '../../lib/geometry/figureFisicaP6';
import '../../lib/geometry/figureFisicaP7';
import '../../lib/geometry/figureFisicaP8';
import '../../lib/geometry/figureCantoni';

// I colori didattici, uno per ruolo. Nel tema scuro vengono schiariti, come già
// fa la tela della geometria: un blu profondo su fondo nero sparisce.
const TINTE: Record<Exclude<Tinta, 'base' | 'tenue' | Fissa | Riempimento>, string> = {
  blu: '#2563EB',
  verde: '#15803D',
  rosso: '#DC2626',
  ocra: '#B45309',
  viola: '#6D28D9',
  arancio: '#EA580C',
  celeste: '#0891B2',
  rosa: '#DB2777',
  grigio: '#6B7280',
  giallo: '#CA8A04',
};

// I riempimenti chiari: una coppia chiaro/scuro ciascuno, perché un fondo
// pensato per la carta bianca acceca su schermo nero.
type Riempimento = 'pieno' | 'pienoVerde' | 'pienoRosso' | 'pienoOcra' | 'pienoViola' | 'chiaro';
const RIEMPIMENTI: Record<Riempimento, [string, string]> = {
  pieno: ['#DBEAFE', '#1C2B44'],
  pienoVerde: ['#DCFCE7', '#14301F'],
  pienoRosso: ['#FEE2E2', '#3A1C1C'],
  pienoOcra: ['#FEF3C7', '#352814'],
  pienoViola: ['#EDE9FE', '#261C40'],
  chiaro: ['#FFFFFF', '#FFFFFF'],
};

// Gli inchiostri per scrivere SOPRA una cosa bianca: sono il testo e il grigio
// del tema chiaro (LIGHT.text e LIGHT.muted in theme.tsx, e un test lo
// controlla), ma restano tali anche nel tema scuro, perché il bianco su cui
// stanno non cambia. Lo 'sfondo' invece è il colore del riquadro, C.card, che
// cambia con il tema: chi copre un filo con lo sfondo non lascia una macchia.
type Fissa = 'sfondo' | 'inchiostro' | 'inchiostroTenue';
const INCHIOSTRO = '#17171C';
const INCHIOSTRO_TENUE = '#6B6B75';

// Funzione-guardia: dice a TypeScript che dopo questo controllo la tinta è
// sicuramente un riempimento, così l'altro ramo sa di non esserlo.
function eRiempimento(t: Tinta): t is Riempimento {
  return t in RIEMPIMENTI;
}

export function Figura({ nome }: { nome: string }) {
  const styles = useStyles();
  const C = usePalette();
  const { scheme } = useTheme();
  const t = useT();

  const fig = figura(nome);
  const prims = useMemo(() => (fig ? espandi(fig.prims) : []), [fig]);

  // Una figura che non esiste non deve rompere la lezione: semplicemente non
  // si disegna niente, e il testo intorno resta leggibile.
  if (!fig) return null;

  const colore = (tinta: Tinta | undefined, difetto: string): string => {
    if (!tinta || tinta === 'base') return difetto;
    if (tinta === 'tenue') return C.muted;
    if (tinta === 'sfondo') return C.card;
    if (tinta === 'inchiostro') return INCHIOSTRO;
    if (tinta === 'inchiostroTenue') return INCHIOSTRO_TENUE;
    if (eRiempimento(tinta)) return RIEMPIMENTI[tinta][scheme === 'dark' ? 1 : 0];
    return adaptAccent(TINTE[tinta], scheme);
  };

  // « a » più la parola tradotta fra parentesi: « a (cateto) ».
  const etichetta = (testo: string, chiave?: string): string => {
    if (!chiave) return testo;
    const parola = t(chiave);
    return testo ? `${testo} ${parola}` : parola;
  };

  return (
    <View style={styles.cornice} accessibilityRole="image" accessibilityLabel={t('fig.disegno')}>
      <View style={[styles.riquadro, { aspectRatio: fig.w / fig.h }]}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${fig.w} ${fig.h}`}>
          {prims.map((p, i) => disegna(p, i, colore, C.text, etichetta))}
        </Svg>
      </View>
    </View>
  );
}

function disegna(
  p: PrimBase,
  i: number,
  colore: (t: Tinta | undefined, difetto: string) => string,
  testoBase: string,
  etichetta: (testo: string, chiave?: string) => string,
) {
  const tratteggio = p.t !== 'testo' && p.tratteggio ? '6,4' : undefined;
  switch (p.t) {
    case 'poly': {
      const punti = p.punti.map((q) => `${q.x},${q.y}`).join(' ');
      const comuni = {
        stroke: p.bordo ? colore(p.bordo, testoBase) : 'none',
        strokeWidth: p.spessore ?? 1.6,
        strokeDasharray: tratteggio,
        strokeLinejoin: 'round' as const,
        strokeLinecap: 'round' as const,
      };
      // Una spezzata aperta (il quadratino dell'angolo retto) non va chiusa.
      if (p.chiusa === false) {
        return <Polyline key={i} points={punti} fill="none" {...comuni} />;
      }
      return <Polygon key={i} points={punti} fill={p.riempi ? colore(p.riempi, testoBase) : 'none'} {...comuni} />;
    }
    case 'linea':
      return (
        <Path
          key={i}
          d={`M ${p.da.x} ${p.da.y} L ${p.a.x} ${p.a.y}`}
          stroke={colore(p.tinta, testoBase)}
          strokeWidth={p.spessore ?? 1.6}
          strokeDasharray={tratteggio}
          strokeLinecap="round"
          fill="none"
        />
      );
    case 'cerchio':
      return (
        <Circle
          key={i}
          cx={p.c.x}
          cy={p.c.y}
          r={p.r}
          fill={p.riempi ? colore(p.riempi, testoBase) : 'none'}
          stroke={p.bordo ? colore(p.bordo, testoBase) : 'none'}
          strokeWidth={p.spessore ?? 1.6}
          strokeDasharray={tratteggio}
        />
      );
    case 'ellisse':
      return (
        <Ellipse
          key={i}
          cx={p.c.x}
          cy={p.c.y}
          rx={p.rx}
          ry={p.ry}
          fill={p.riempi ? colore(p.riempi, testoBase) : 'none'}
          stroke={p.bordo ? colore(p.bordo, testoBase) : 'none'}
          strokeWidth={p.spessore ?? 1.6}
          strokeDasharray={tratteggio}
        />
      );
    case 'path':
      return (
        <Path
          key={i}
          d={p.d}
          fill={p.riempi ? colore(p.riempi, testoBase) : 'none'}
          stroke={p.bordo ? colore(p.bordo, testoBase) : 'none'}
          strokeWidth={p.spessore ?? 1.6}
          strokeDasharray={tratteggio}
          strokeLinecap="round"
        />
      );
    case 'testo': {
      const corpo = p.corpo ?? 12;
      const ancora = p.ancora === 'inizio' ? 'start' : p.ancora === 'fine' ? 'end' : 'middle';
      return (
        <SvgText
          key={i}
          x={p.p.x}
          // In SVG la y del testo è la linea di base. Lo spostamento mette il
          // testo centrato sul punto, che è il modo in cui le figure sono pensate.
          y={p.p.y + corpo * 0.35}
          fill={colore(p.tinta, testoBase)}
          fontSize={corpo}
          fontWeight={p.peso === 'forte' ? '700' : '400'}
          fontStyle={p.corsivo ? 'italic' : 'normal'}
          textAnchor={ancora}
        >
          {etichetta(p.testo, p.chiave)}
        </SvgText>
      );
    }
    default:
      return null;
  }
}

const useStyles = makeStyles((C) => ({
  cornice: {
    marginVertical: 10,
    alignItems: 'center',
    width: '100%',
  },
  // Su un telefono la figura prende tutta la larghezza; su un computer si ferma,
  // perché una figura larga mezzo metro non si guarda meglio.
  riquadro: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: C.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line,
    padding: 6,
  },
}));
