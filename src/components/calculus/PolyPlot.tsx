// Grafico di un polinomio (e della sua derivata), con i punti notevoli evidenziati.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { evalPolyNum, type Poly } from '../../lib/calculus/poly';
import { adaptAccent, makeStyles, usePalette, useTheme } from '../../lib/theme';

export type PlotPoint = { x: number; y: number; color: string };

function niceStep(range: number): number {
  const raw = range / 8;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

export function PolyPlot({
  width,
  height,
  f,
  df,
  xmin,
  xmax,
  points,
}: {
  width: number;
  height: number;
  f: Poly;
  df?: Poly;
  xmin: number;
  xmax: number;
  points: PlotPoint[];
}) {
  const styles = useStyles();
  // Intervallo verticale: quanto basta per vedere f (e f') nella finestra orizzontale.
  const samples = Array.from({ length: 300 }, (_, i) => xmin + ((xmax - xmin) * i) / 299);
  const values = samples.flatMap((x) => [evalPolyNum(f, x), ...(df ? [evalPolyNum(df, x)] : [])]).filter(Number.isFinite);
  let ymin = Math.min(0, ...values);
  let ymax = Math.max(0, ...values);
  if (ymax - ymin < 1e-9) {
    ymin -= 1;
    ymax += 1;
  }
  const padY = (ymax - ymin) * 0.08;
  ymin -= padY;
  ymax += padY;

  const sx = (x: number) => ((x - xmin) / (xmax - xmin)) * width;
  const sy = (y: number) => height - ((y - ymin) / (ymax - ymin)) * height;

  const path = (p: Poly) =>
    samples
      .map((x, i) => {
        const y = evalPolyNum(p, x);
        if (!Number.isFinite(y)) return '';
        return `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`;
      })
      .join(' ');

  // Il foglio del grafico segue il tema: nel tema scuro un rettangolo bianco in
  // mezzo a una schermata nera abbaglia, e le curve scure sopra si perdono.
  const C = usePalette();
  const { scheme } = useTheme();
  const assi = C.muted;
  const quadretti = C.line;

  const xStep = niceStep(xmax - xmin);
  const yStep = niceStep(ymax - ymin);
  const grid: ReactNode[] = [];
  for (let x = Math.ceil(xmin / xStep) * xStep; x <= xmax + 1e-9; x += xStep) {
    grid.push(<Line key={`gx${x}`} x1={sx(x)} y1={0} x2={sx(x)} y2={height} stroke={Math.abs(x) < 1e-9 ? assi : quadretti} strokeWidth={Math.abs(x) < 1e-9 ? 1.5 : 1} />);
  }
  for (let y = Math.ceil(ymin / yStep) * yStep; y <= ymax + 1e-9; y += yStep) {
    grid.push(<Line key={`gy${y}`} x1={0} y1={sy(y)} x2={width} y2={sy(y)} stroke={Math.abs(y) < 1e-9 ? assi : quadretti} strokeWidth={Math.abs(y) < 1e-9 ? 1.5 : 1} />);
  }

  return (
    <View style={[styles.wrap, { width, height }]}>
      <Svg width={width} height={height}>
        <Rect x={0} y={0} width={width} height={height} fill={C.card} />
        {grid}
        <Path d={path(f)} fill="none" stroke={C.accentText} strokeWidth={2.5} />
        {df ? <Path d={path(df)} fill="none" stroke={C.done} strokeWidth={2} strokeDasharray={[6, 5]} /> : null}
        {points.map((p, i) => (
          <Circle key={`p${i}`} cx={sx(p.x)} cy={sy(p.y)} r={5} fill={adaptAccent(p.color, scheme)} stroke={C.card} strokeWidth={2} />
        ))}
      </Svg>
    </View>
  );
}


const useStyles = makeStyles((C) => ({
  wrap: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
}));
