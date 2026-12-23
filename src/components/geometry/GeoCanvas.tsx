// La tela della geometria: disegna le primitive e riconosce il tocco e il trascinamento dei punti.
import { useMemo, useRef, type ReactNode } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Text as SvgText } from 'react-native-svg';
import { PX_PER_CM, type Prim } from '../../lib/geometry/prims';
import { angleArc, toScreen, toWorld, visibleBox } from '../../lib/geometry/svg';
import { clipLine, dist, type Box, type P } from '../../lib/geometry/vec';
import { adaptAccent, makeStyles, usePalette, useTheme } from '../../lib/theme';

// I colori della tela. renderPrim non e' un componente, quindi non puo' chiedere
// il tema da solo: glieli passa GeoCanvas. adatta() schiarisce nel tema scuro i
// colori scelti dalle costruzioni (blu, verde, arancio...), che altrimenti su
// fondo nero si perderebbero; i colori presi dal tema sono gia' giusti e non si
// toccano.
type Tinte = {
  testo: string;
  accento: string;
  fatto: string;
  avviso: string;
  foglio: string;
  assi: string;
  quadretti: string;
  adatta: (c: string | undefined, predefinito: string) => string;
};

type Props = {
  width: number;
  height: number;
  prims: Prim[];
  dragEnabled?: boolean;
  onTap?: (p: P, hitId?: string) => void;
  onDragStart?: (id: string) => void;
  onDragMove?: (id: string, p: P) => void;
  onDragEnd?: (id: string) => void;
};

// Quanto vicino al dito deve stare un punto per essere toccato (in pixel).
const HIT_PX = 26;

function nearestPointId(prims: Prim[], p: P, tolCm: number): string | undefined {
  let best: { id: string; d: number } | undefined;
  for (const prim of prims) {
    if (prim.kind !== 'point' || !prim.id) continue;
    const d = dist(p, prim.p);
    if (d <= tolCm && (!best || d < best.d)) best = { id: prim.id, d };
  }
  return best?.id;
}

export function GeoCanvas(props: Props) {
  const styles = useStyles();
  const { width, height, prims } = props;
  // Il gestore del tocco legge sempre le proprietà più recenti.
  const latest = useRef(props);
  latest.current = props;
  const gesture = useRef<{ x: number; y: number; dragId: string | null; moved: boolean }>({
    x: 0,
    y: 0,
    dragId: null,
    moved: false,
  });

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const cur = latest.current;
          const p = toWorld(locationX, locationY, cur.width, cur.height);
          const id = cur.dragEnabled ? nearestPointId(cur.prims, p, HIT_PX / PX_PER_CM) : undefined;
          gesture.current = { x: locationX, y: locationY, dragId: id ?? null, moved: false };
          if (id) cur.onDragStart?.(id);
        },
        onPanResponderMove: (_evt, g) => {
          const s = gesture.current;
          if (Math.abs(g.dx) + Math.abs(g.dy) > 4) s.moved = true;
          if (s.dragId) {
            const cur = latest.current;
            cur.onDragMove?.(s.dragId, toWorld(s.x + g.dx, s.y + g.dy, cur.width, cur.height));
          }
        },
        onPanResponderRelease: () => {
          const s = gesture.current;
          const cur = latest.current;
          if (s.dragId) {
            const id = s.dragId;
            gesture.current = { ...s, dragId: null };
            cur.onDragEnd?.(id);
            return;
          }
          if (!s.moved) {
            const p = toWorld(s.x, s.y, cur.width, cur.height);
            cur.onTap?.(p, nearestPointId(cur.prims, p, HIT_PX / PX_PER_CM));
          }
        },
        onPanResponderTerminate: () => {
          gesture.current = { ...gesture.current, dragId: null };
        },
      }),
    [],
  );

  const C = usePalette();
  const { scheme } = useTheme();
  const tinte: Tinte = {
    testo: C.text,
    accento: C.accentText,
    fatto: C.done,
    avviso: C.warn,
    foglio: C.card,
    assi: C.muted,
    quadretti: C.line,
    adatta: (c, predefinito) => (c ? adaptAccent(c, scheme) : predefinito),
  };

  const box: Box = visibleBox(width, height);
  const s = (p: P) => toScreen(p, width, height);

  // Griglia: una linea ogni centimetro, gli assi un po' più scuri.
  const grid: ReactNode[] = [];
  for (let x = Math.ceil(box.xmin); x <= box.xmax; x++) {
    const a = s({ x, y: box.ymin });
    const b = s({ x, y: box.ymax });
    grid.push(
      <Line key={`gx${x}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={x === 0 ? tinte.assi : tinte.quadretti} strokeWidth={x === 0 ? 1.5 : 1} />,
    );
  }
  for (let y = Math.ceil(box.ymin); y <= box.ymax; y++) {
    const a = s({ x: box.xmin, y });
    const b = s({ x: box.xmax, y });
    grid.push(
      <Line key={`gy${y}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={y === 0 ? tinte.assi : tinte.quadretti} strokeWidth={y === 0 ? 1.5 : 1} />,
    );
  }

  return (
    <View style={[styles.wrap, { width, height }]} {...responder.panHandlers}>
      <Svg width={width} height={height}>
        {grid}
        {prims.map((prim, i) => renderPrim(prim, i, s, box, tinte))}
      </Svg>
    </View>
  );
}

function renderPrim(prim: Prim, key: number, s: (p: P) => P, box: Box, tinte: Tinte): ReactNode {
  const dash = (d?: boolean) => (d ? [6, 5] : undefined);
  switch (prim.kind) {
    case 'segment': {
      const a = s(prim.a);
      const b = s(prim.b);
      return (
        <Line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={tinte.adatta(prim.color, tinte.testo)} strokeWidth={2.5} strokeDasharray={dash(prim.dashed)} />
      );
    }
    case 'line': {
      const clipped = clipLine({ p: prim.p, d: prim.d }, box);
      if (!clipped) return null;
      const a = s(clipped[0]);
      const b = s(clipped[1]);
      return (
        <Line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={tinte.adatta(prim.color, tinte.accento)} strokeWidth={2} strokeDasharray={dash(prim.dashed)} />
      );
    }
    case 'circle': {
      const c = s(prim.c);
      return (
        <Circle key={key} cx={c.x} cy={c.y} r={prim.r * PX_PER_CM} fill="none" stroke={tinte.adatta(prim.color, tinte.fatto)} strokeWidth={2} strokeDasharray={dash(prim.dashed)} />
      );
    }
    case 'polygon': {
      const points = prim.pts
        .map((p) => {
          const q = s(p);
          return `${q.x},${q.y}`;
        })
        .join(' ');
      return (
        <Polygon key={key} points={points} fill={prim.fill ?? 'none'} stroke={tinte.adatta(prim.color, tinte.accento)} strokeWidth={2.5} strokeDasharray={dash(prim.dashed)} />
      );
    }
    case 'angle': {
      const arc = angleArc(prim.a, prim.v, prim.b);
      if (!arc) return null;
      const st = s(arc.start);
      const en = s(arc.end);
      const rr = 0.5 * PX_PER_CM;
      const lp = s(arc.label);
      return (
        <G key={key}>
          <Path d={`M ${st.x} ${st.y} A ${rr} ${rr} 0 0 ${arc.sweep} ${en.x} ${en.y}`} fill="none" stroke={tinte.adatta(prim.color, tinte.avviso)} strokeWidth={1.8} />
          {prim.label ? (
            <SvgText x={lp.x} y={lp.y} fontSize={12} fill={tinte.adatta(prim.color, tinte.avviso)} textAnchor="middle">
              {prim.label}
            </SvgText>
          ) : null}
        </G>
      );
    }
    case 'point': {
      const q = s(prim.p);
      return (
        <G key={key}>
          <Circle cx={q.x} cy={q.y} r={prim.draggable ? 7 : 5} fill={tinte.adatta(prim.color, tinte.testo)} stroke={tinte.foglio} strokeWidth={2} />
          {prim.label ? (
            <SvgText x={q.x + 9} y={q.y - 9} fontSize={15} fontWeight="bold" fill={tinte.adatta(prim.color, tinte.testo)}>
              {prim.label}
            </SvgText>
          ) : null}
        </G>
      );
    }
    case 'text': {
      const q = s(prim.p);
      return (
        <SvgText key={key} x={q.x} y={q.y} fontSize={13} fill={tinte.adatta(prim.color, tinte.testo)}>
          {prim.text}
        </SvgText>
      );
    }
  }
}

const useStyles = makeStyles((C) => ({
  wrap: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
}));
