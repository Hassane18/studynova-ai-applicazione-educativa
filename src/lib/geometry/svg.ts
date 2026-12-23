// Disegno delle primitive come SVG (per il PDF) e calcoli comuni per gli archi degli angoli.
import { PX_PER_CM, type Prim } from './prims';
import { clipLine, cross, norm, sub, unit, add, scale, type Box, type P } from './vec';

// Dal sistema matematico (y in alto, origine al centro) allo schermo (y in basso, origine in alto a sinistra).
export function toScreen(p: P, W: number, H: number): P {
  return { x: W / 2 + p.x * PX_PER_CM, y: H / 2 - p.y * PX_PER_CM };
}

export function toWorld(sx: number, sy: number, W: number, H: number): P {
  return { x: (sx - W / 2) / PX_PER_CM, y: (H / 2 - sy) / PX_PER_CM };
}

// Il rettangolo visibile, in centimetri, con l'origine al centro.
export function visibleBox(W: number, H: number): Box {
  return { xmin: -W / 2 / PX_PER_CM, xmax: W / 2 / PX_PER_CM, ymin: -H / 2 / PX_PER_CM, ymax: H / 2 / PX_PER_CM };
}

// Arco di un angolo con vertice v: i due punti sul raggio di 0,5 cm, la bisettrice per l'etichetta, il verso.
export function angleArc(a: P, v: P, b: P): { start: P; end: P; label: P; sweep: 0 | 1 } | null {
  const u = sub(a, v);
  const w = sub(b, v);
  if (norm(u) < 1e-9 || norm(w) < 1e-9) return null;
  const uu = unit(u);
  const ww = unit(w);
  const rho = 0.5;
  const bis = add(uu, ww);
  const label = norm(bis) > 1e-9 ? add(v, scale(unit(bis), 0.85)) : v;
  // Sullo schermo l'asse y è rovesciato: un verso antiorario del piano diventa orario, quindi il flag dell'arco cambia.
  const sweep: 0 | 1 = cross(uu, ww) > 0 ? 1 : 0;
  return { start: add(v, scale(uu, rho)), end: add(v, scale(ww, rho)), label, sweep };
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const r1 = (x: number) => Math.round(x * 10) / 10;

// Tutte le primitive come elementi SVG, con la stessa disposizione della lavagna.
export function primsToSvg(prims: Prim[], W: number, H: number): string {
  const box = visibleBox(W, H);
  const s = (p: P) => toScreen(p, W, H);
  const out: string[] = [];
  const dash = (d?: boolean) => (d ? ' stroke-dasharray="6 5"' : '');

  for (const prim of prims) {
    switch (prim.kind) {
      case 'segment': {
        const a = s(prim.a);
        const b = s(prim.b);
        out.push(
          `<line x1="${r1(a.x)}" y1="${r1(a.y)}" x2="${r1(b.x)}" y2="${r1(b.y)}" stroke="${prim.color ?? '#17171C'}" stroke-width="2.5"${dash(prim.dashed)}/>`,
        );
        break;
      }
      case 'line': {
        const clipped = clipLine({ p: prim.p, d: prim.d }, box);
        if (!clipped) break;
        const a = s(clipped[0]);
        const b = s(clipped[1]);
        out.push(
          `<line x1="${r1(a.x)}" y1="${r1(a.y)}" x2="${r1(b.x)}" y2="${r1(b.y)}" stroke="${prim.color ?? '#4F46E5'}" stroke-width="2"${dash(prim.dashed)}/>`,
        );
        break;
      }
      case 'circle': {
        const c = s(prim.c);
        out.push(
          `<circle cx="${r1(c.x)}" cy="${r1(c.y)}" r="${r1(prim.r * PX_PER_CM)}" fill="none" stroke="${prim.color ?? '#0D9488'}" stroke-width="2"${dash(prim.dashed)}/>`,
        );
        break;
      }
      case 'polygon': {
        const points = prim.pts.map((p) => {
          const q = s(p);
          return `${r1(q.x)},${r1(q.y)}`;
        });
        out.push(
          `<polygon points="${points.join(' ')}" fill="${prim.fill ?? 'none'}" stroke="${prim.color ?? '#2563EB'}" stroke-width="2.5"${dash(prim.dashed)}/>`,
        );
        break;
      }
      case 'angle': {
        const arc = angleArc(prim.a, prim.v, prim.b);
        if (!arc) break;
        const st = s(arc.start);
        const en = s(arc.end);
        const rr = 0.5 * PX_PER_CM;
        out.push(
          `<path d="M ${r1(st.x)} ${r1(st.y)} A ${rr} ${rr} 0 0 ${arc.sweep} ${r1(en.x)} ${r1(en.y)}" fill="none" stroke="${prim.color ?? '#B45309'}" stroke-width="1.8"/>`,
        );
        if (prim.label) {
          const lp = s(arc.label);
          out.push(
            `<text x="${r1(lp.x)}" y="${r1(lp.y)}" font-size="12" font-family="Helvetica, Arial, sans-serif" fill="${prim.color ?? '#B45309'}" text-anchor="middle">${esc(prim.label)}</text>`,
          );
        }
        break;
      }
      case 'point': {
        const q = s(prim.p);
        out.push(`<circle cx="${r1(q.x)}" cy="${r1(q.y)}" r="4.5" fill="${prim.color ?? '#17171C'}"/>`);
        if (prim.label) {
          out.push(
            `<text x="${r1(q.x + 8)}" y="${r1(q.y - 8)}" font-size="15" font-weight="bold" font-family="Helvetica, Arial, sans-serif" fill="${prim.color ?? '#17171C'}">${esc(prim.label)}</text>`,
          );
        }
        break;
      }
      case 'text': {
        const q = s(prim.p);
        out.push(
          `<text x="${r1(q.x)}" y="${r1(q.y)}" font-size="13" font-family="Helvetica, Arial, sans-serif" fill="${prim.color ?? '#17171C'}">${esc(prim.text)}</text>`,
        );
        break;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF"/>
${out.join('\n')}
</svg>`;
}

// La pagina del PDF: titolo, disegno e misure.
export function geometryHtml(title: string, svg: string, measures: string[]): string {
  const items = measures.map((m) => `<li>${esc(m)}</li>`).join('');
  const measuresBlock = measures.length > 0 ? `<h2>Misure</h2><ul>${items}</ul>` : '';
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  body { font-family: Helvetica, Arial, sans-serif; color: #17171C; margin: 28px; }
  h1 { font-size: 20px; margin: 0 0 12px 0; }
  h2 { font-size: 15px; margin: 18px 0 6px 0; color: #312E81; }
  svg { border: 1px solid #E7E5DE; border-radius: 8px; max-width: 100%; height: auto; }
  li { margin-bottom: 4px; font-size: 13px; }
</style>
</head>
<body>
<h1>${esc(title)}</h1>
${svg}
${measuresBlock}
</body>
</html>`;
}
