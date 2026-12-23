// Scheda da stampare o salvare in PDF, scritta in HTML semplice.
import { splitFractions } from '../math/fractions';
import { haFigure, nomeFiguraDiRiga } from '../geometry/figure';
import { figuraSvg } from '../geometry/figureSvg';

export type WorksheetExercise = { question: string; answer: string };
export type WorksheetSection = { title: string; exercises: WorksheetExercise[] };

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Le frazioni si impilano anche sulla carta: numeratore sopra, linea, denominatore
// sotto. La regola su che cosa sia una frazione è la stessa dello schermo.
export function stackFractions(text: string, traduci?: (chiave: string) => string): string {
  // Un testo con un disegno dentro si legge riga per riga: le righe normali
  // restano testo, quella del segnaposto diventa il disegno vero, in SVG.
  // Così una scheda stampata mostra la figura e non « [fig:pitagora] ».
  if (haFigure(text)) {
    return text
      .split('\n')
      .map((riga) => {
        const nome = nomeFiguraDiRiga(riga);
        return nome ? figuraSvg(nome, traduci) : pezziDiRiga(riga);
      })
      .join('<br>');
  }
  return pezziDiRiga(text);
}

function pezziDiRiga(text: string): string {
  return splitFractions(text)
    .map((p) =>
      p.kind === 'frac'
        ? `<span class="fr"><span class="n">${p.num}</span><span class="d">${p.den}</span></span>`
        : escapeHtml(p.text),
    )
    .join('');
}

export function buildWorksheetHtml(opts: {
  title: string;
  subject: string;
  sections: WorksheetSection[];
  withAnswers: boolean;
  date?: string;
}): string {
  const exerciseCount = opts.sections.reduce((n, s) => n + s.exercises.length, 0);
  let counter = 0;

  const body = opts.sections
    .map((section) => {
      const items = section.exercises
        .map((ex) => {
          counter += 1;
          return `<div class="ex"><p><b>${counter}.</b> ${stackFractions(ex.question)}</p><div class="line"></div><div class="line"></div></div>`;
        })
        .join('');
      return `<section><h2>${escapeHtml(section.title)}</h2>${items}</section>`;
    })
    .join('');

  let answers = '';
  if (opts.withAnswers) {
    let n = 0;
    const rows = opts.sections
      .map((section) =>
        section.exercises
          .map((ex) => {
            n += 1;
            return `<li><b>${n}.</b> ${stackFractions(ex.answer)}</li>`;
          })
          .join(''),
      )
      .join('');
    answers = `<div class="answers"><h2>Soluzioni</h2><ol>${rows}</ol></div>`;
  }

  const date = opts.date ? escapeHtml(opts.date) : '';
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  body { font-family: Helvetica, Arial, sans-serif; color: #17171C; margin: 32px; font-size: 14px; }
  header { border-bottom: 3px solid #4F46E5; padding-bottom: 8px; margin-bottom: 16px; }
  h1 { font-size: 22px; margin: 0 0 4px 0; }
  .meta { color: #6B6B75; font-size: 12px; }
  .name { margin-top: 10px; }
  h2 { font-size: 16px; color: #312E81; margin: 18px 0 8px 0; }
  .ex { margin-bottom: 10px; page-break-inside: avoid; }
  .ex p { margin: 0 0 4px 0; line-height: 1.4; }
  .line { border-bottom: 1px solid #C7C7D1; height: 22px; }
  .answers { page-break-before: always; }
  .answers ol { list-style: none; padding-left: 0; margin: 0; }
  .answers li { margin-bottom: 4px; }
  .fr { display: inline-block; text-align: center; vertical-align: -0.52em; margin: 0 2px; }
  .fr .n { display: block; padding: 0 2px; line-height: 1.1; }
  .fr .d { display: block; padding: 0 2px; line-height: 1.1; border-top: 1.4px solid currentColor; }
</style>
</head>
<body>
<header>
  <h1>${escapeHtml(opts.title)}</h1>
  <div class="meta">${escapeHtml(opts.subject)} · ${exerciseCount} esercizi${date ? ` · ${date}` : ''}</div>
  <div class="name">Nome: ______________________________ &nbsp;&nbsp; Classe: ________</div>
</header>
${body}
${answers}
</body>
</html>`;
}
