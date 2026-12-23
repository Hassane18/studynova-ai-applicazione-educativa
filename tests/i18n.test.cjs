'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { DICT, LANGUAGES, DEFAULT_LANG, missingKeys } = require('../.math-build/i18n/dict.js');

const OTHER = LANGUAGES.map((l) => l.code).filter((c) => c !== DEFAULT_LANG);

test('le quattro lingue previste ci sono tutte', () => {
  assert.deepStrictEqual(
    LANGUAGES.map((l) => l.code).sort(),
    ['de', 'en', 'fr', 'it'],
  );
});

test('nessuna lingua ha chiavi mancanti rispetto all’italiano', () => {
  for (const lang of OTHER) {
    assert.deepStrictEqual(missingKeys(lang), [], `chiavi mancanti in ${lang}`);
  }
});

test('nessuna lingua ha chiavi in più che l’italiano non conosce', () => {
  const base = new Set(Object.keys(DICT[DEFAULT_LANG]));
  for (const lang of OTHER) {
    const extra = Object.keys(DICT[lang]).filter((k) => !base.has(k));
    assert.deepStrictEqual(extra, [], `chiavi di troppo in ${lang}`);
  }
});

test('nessuna traduzione è vuota o lasciata uguale alla chiave', () => {
  for (const lang of LANGUAGES.map((l) => l.code)) {
    for (const [key, value] of Object.entries(DICT[lang])) {
      assert.ok(typeof value === 'string' && value.trim().length > 0, `${lang}/${key} è vuota`);
      assert.notStrictEqual(value, key, `${lang}/${key} è rimasta uguale alla chiave`);
    }
  }
});

test('le 17 materie hanno nome e descrizione in ogni lingua', () => {
  const ids = [
    'matematica', 'fisica', 'chimica', 'biologia', 'scienze', 'geografia', 'storia',
    'inglese', 'francese', 'italiano', 'tedesco', 'informatica', 'economia',
    'educazione-civica', 'letteratura', 'arte', 'musica',
  ];
  for (const lang of LANGUAGES.map((l) => l.code)) {
    for (const id of ids) {
      assert.ok(DICT[lang][`subj.${id}`], `manca il nome di ${id} in ${lang}`);
      assert.ok(DICT[lang][`subj.${id}.desc`], `manca la descrizione di ${id} in ${lang}`);
    }
  }
});

test('l’italiano non è stato alterato: alcune stringhe chiave restano identiche', () => {
  assert.strictEqual(DICT.it['lab.lessons'], 'Lezioni');
  assert.strictEqual(DICT.it['lab.worksheets'], 'Schede PDF');
  assert.strictEqual(DICT.it['subj.matematica'], 'Matematica');
  assert.strictEqual(DICT.it['geo.title'], 'Laboratorio di geometria');
  assert.strictEqual(DICT.it['home.allDone'], 'Hai completato tutte le lezioni di questa materia');
});

test('i segnaposto {n}, {total}… ci sono in tutte le lingue, altrimenti un numero sparirebbe', () => {
  const segnaposto = (s) => (s.match(/\{\w+\}/g) ?? []).slice().sort().join(',');
  for (const [key, value] of Object.entries(DICT[DEFAULT_LANG])) {
    const atteso = segnaposto(value);
    for (const lang of OTHER) {
      assert.strictEqual(
        segnaposto(DICT[lang][key]),
        atteso,
        `${lang}/${key}: i segnaposto non combaciano con l’italiano`,
      );
    }
  }
});

test('nessuna traduzione lascia un segnaposto con un nome sbagliato', () => {
  // I nomi ammessi sono quelli che il codice passa davvero a fill().
  const ammessi = new Set([
    'n', 'total', 'done', 'score', 'title', 'answer', 'subject', 'size', 'angle',
    'p', 'img', 'deg', 'k',
    // Trigonometria: lati, angoli e numeri intermedi che src/lib/math/trig.ts
    // mette nei suoi Step (a e b cateti, c ipotenusa, sum e c2 la verifica di
    // Pitagora, ratio il rapporto della tangente).
    'a', 'b', 'c', 'alpha', 'beta', 'sum', 'c2', 'ratio',
    // Statistica: i dati e i numeri intermedi che src/lib/math/stats.ts mette nei
    // suoi Step, più quelli della schermata ({value} nei riepiloghi, {list} per
    // l'elenco delle mode, che StepsReveal unisce con la congiunzione della lingua).
    'value', 'data', 'terms', 'result', 'lo', 'hi', 'count', 'max', 'list',
    'favorable', 'fraction', 'percent',
    // Aritmetica: i valori che src/lib/math/numbers.ts e la schermata mettono nei
    // passaggi (fattori, resti della divisione euclidea, i due termini di una
    // frazione, le unità di misura e i metri a cui corrispondono).
    'm', 'd', 'q', 'form', 'x', 'y', 'r', 'product', 'gcd', 'op', 'f1', 'f2',
    'den', 'pden', 'qden', 'pnum', 'qnum', 'num', 'inverse', 'whole', 'part',
    'ratio', 'checks', 'unit', 'metres', 'from', 'to',
    // Algebra: src/lib/math/equations.ts tiene fuori dal dizionario le formule
    // (passate come {eq} o {expr}) e ci mette solo la parte in parole, più il
    // segno di verifica {mark} e i determinanti del sistema.
    'eq', 'expr', 'rest', 'coef', 'rhs', 'delta', 'sqrt', 'x1', 'x2', 'mark',
    'root', 'eq1', 'eq2', 'det', 'dx', 'dy', 'ok1', 'ok2',
    // Grafici: il nome della funzione ({name}, {f}, {g}), l'etichetta di un
    // parametro nei pulsanti + e − ({label}), il dominio e gli elenchi di punti.
    'label', 'name', 'text', 'point', 'points', 'f', 'g',
    // Calcolo: il polinomio scritto ({poly}, {term}), gli esponenti, i pezzi
    // dell'integrale e del limite, e le parole che la lingua sceglie per un punto
    // critico ({kind}) o per l'andamento di un intervallo ({trend}).
    'body', 'poly', 'term', 'nc', 'exp', 'next', 'at', 'fa', 'fb', 'x0', 'y0',
    'piece', 'lo', 'hi', 's', 'e', 'dn', 'dd', 'direction', 'top', 'bottom',
    'ln', 'ld', 'limit', 'nv', 'dv', 'nq', 'dq', 'left', 'right', 'target',
    'kind', 'trend', 'i',
  ]);
  for (const lang of Object.keys(DICT)) {
    for (const [key, value] of Object.entries(DICT[lang])) {
      for (const m of value.match(/\{(\w+)\}/g) ?? []) {
        const nome = m.slice(1, -1);
        assert.ok(ammessi.has(nome), `${lang}/${key}: segnaposto sconosciuto ${m}`);
      }
    }
  }
});

// ---------- Ogni chiave usata dal codice esiste in tutte e quattro le lingue ----------
// Questo è il controllo che impedisce una «versione incompleta»: se una schermata
// chiede una chiave che il dizionario non ha, t() mostrerebbe la chiave grezza
// (per esempio «calc.s.der.x») invece della frase. Il test legge i file sorgente,
// non quelli compilati, perché le schermate (.tsx) non entrano in .math-build.
const fs = require('node:fs');
const path = require('node:path');

function fileSorgenti(dir) {
  const out = [];
  for (const nome of fs.readdirSync(dir)) {
    const p = path.join(dir, nome);
    if (fs.statSync(p).isDirectory()) out.push(...fileSorgenti(p));
    else if (/\.tsx?$/.test(nome)) out.push(p);
  }
  return out;
}

// Prefissi che il dizionario usa davvero (common, calc, geo, lab, …): una stringa
// del codice che comincia così e ha dei punti è una chiave, non un nome di file.
const PREFISSI = new Set(Object.keys(DICT[DEFAULT_LANG]).map((k) => k.split('.')[0]));
const CHIAVE = /^[A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_]+)+$/;

test('ogni chiave usata nel codice esiste in tutte e quattro le lingue', () => {
  const radice = path.join(__dirname, '..', 'src');
  const dizionario = path.join(radice, 'lib', 'i18n', 'dict.ts');
  const mancanti = [];
  for (const file of fileSorgenti(radice)) {
    if (file === dizionario) continue;
    const testo = fs.readFileSync(file, 'utf8');
    for (const m of testo.matchAll(/'([^'\\\n]+)'/g)) {
      const val = m[1];
      if (val.includes('/') || val.includes(' ') || /\.(tsx?|cjs|json|js|png|svg|html|pdf)$/.test(val)) continue;
      if (!CHIAVE.test(val) || !PREFISSI.has(val.split('.')[0])) continue;
      for (const lang of LANGUAGES.map((l) => l.code)) {
        if (!(val in DICT[lang])) mancanti.push(`${lang}/${val}  (${path.relative(radice, file)})`);
      }
    }
  }
  assert.deepStrictEqual(mancanti, [], `chiavi usate dal codice ma assenti dal dizionario:\n${mancanti.join('\n')}`);
});

test('le chiavi costruite a pezzi (calc.s.study.max, calc.kind.max…) ci sono tutte', () => {
  // src/lib/calculus/poly.ts scrive `calc.s.study.${c.kind}` e views.tsx
  // `calc.kind.${c.kind}`: nessuna stringa intera da cercare nel codice, quindi
  // le elenco qui.
  const attese = [
    'calc.s.study.max', 'calc.s.study.min', 'calc.s.study.flex',
    'calc.s.study.up', 'calc.s.study.down',
    'calc.kind.max', 'calc.kind.min', 'calc.kind.flex',
    'calc.trend.up', 'calc.trend.down',
  ];
  for (const lang of LANGUAGES.map((l) => l.code)) {
    for (const key of attese) {
      assert.ok(key in DICT[lang], `manca ${key} in ${lang}`);
    }
  }
});
