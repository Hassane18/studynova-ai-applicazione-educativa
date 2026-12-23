// Gli attrezzi del secondo grado: equazioni, parabole, segno di un trinomio,
// disequazioni e tabelle dei segni.
//
// Tutto si calcola dai coefficienti. Una figura che segna le soluzioni di
// x² − 5x + 6 = 0 le prende da `soluzioni`, la parte di parabola sopra l'asse
// la prende da `risolviDisequazione`: un disegno che mette la radice a 2,5 o
// colora di verde la parte sbagliata non è nemmeno esprimibile. I test
// rifanno gli stessi conti per un'altra strada (sostituendo i numeri).

// ax² + bx + c, con a diverso da zero: con a = 0 non è più di secondo grado.
export type Trinomio = { a: number; b: number; c: number };

function controlla(t: Trinomio): void {
  if (!Number.isFinite(t.a) || !Number.isFinite(t.b) || !Number.isFinite(t.c)) throw new Error('coefficienti non validi');
  if (t.a === 0) throw new Error('con a = 0 l’equazione non è di secondo grado');
}

export function valore(t: Trinomio, x: number): number {
  return t.a * x * x + t.b * x + t.c;
}

// Δ = b² − 4ac.
export function discriminante(t: Trinomio): number {
  controlla(t);
  return t.b * t.b - 4 * t.a * t.c;
}

// Le soluzioni reali, dalla più piccola alla più grande: due, una (doppia) o
// nessuna. Gli errori di arrotondamento non devono trasformare una soluzione
// doppia in due soluzioni quasi uguali, quindi Δ vicinissimo a zero vale zero.
export function soluzioni(t: Trinomio): number[] {
  const d = discriminante(t);
  const scala = Math.max(1, t.b * t.b, Math.abs(4 * t.a * t.c));
  if (Math.abs(d) <= 1e-12 * scala) return [pulisci(-t.b / (2 * t.a))];
  if (d < 0) return [];
  const r = Math.sqrt(d);
  const x1 = (-t.b - r) / (2 * t.a);
  const x2 = (-t.b + r) / (2 * t.a);
  return [pulisci(Math.min(x1, x2)), pulisci(Math.max(x1, x2))];
}

// 2.9999999999999996 diventa 3: i numeri delle figure devono essere quelli
// che lo studente scriverebbe.
function pulisci(v: number): number {
  const r = Math.round(v * 1e9) / 1e9;
  return Object.is(r, -0) ? 0 : r;
}

// Quante soluzioni reali ha l'equazione: 2, 1 (doppia) o 0.
export function quanteSoluzioni(t: Trinomio): 0 | 1 | 2 {
  return soluzioni(t).length as 0 | 1 | 2;
}

// Il vertice della parabola y = ax² + bx + c: x = −b/(2a), y = valore lì.
export function vertice(t: Trinomio): { x: number; y: number } {
  controlla(t);
  const x = pulisci(-t.b / (2 * t.a));
  return { x, y: pulisci(valore(t, x)) };
}

// Somma e prodotto delle soluzioni (Viète): −b/a e c/a. Valgono anche quando
// le soluzioni reali non ci sono, ma allora non sono la somma di due numeri
// reali: chi le usa per scomporre deve prima guardare Δ.
export function sommaProdotto(t: Trinomio): { somma: number; prodotto: number } {
  controlla(t);
  return { somma: pulisci(-t.b / t.a), prodotto: pulisci(t.c / t.a) };
}

// Il segno di un numero: −1, 0 o +1.
export function segno(v: number): -1 | 0 | 1 {
  if (Math.abs(v) < 1e-12) return 0;
  return v > 0 ? 1 : -1;
}

// ---------------------------------------------------------------------------
// Insiemi di soluzioni
// ---------------------------------------------------------------------------

// Un intervallo della retta dei numeri; −Infinity e +Infinity per le semirette.
export type Intervallo = { da: number; a: number; daIncluso: boolean; aIncluso: boolean };
export type Verso = '>' | '>=' | '<' | '<=';

function vale(s: -1 | 0 | 1, verso: Verso): boolean {
  if (verso === '>') return s > 0;
  if (verso === '>=') return s >= 0;
  if (verso === '<') return s < 0;
  return s <= 0;
}

// Le soluzioni di una disequazione « espressione verso 0 » quando il segno
// dell'espressione cambia solo nei punti critici: si prova un valore in ogni
// tratto fra due punti critici, e in ogni punto critico. È il metodo della
// tabella dei segni, fatto con i numeri invece che a occhio; i tratti
// consecutivi che valgono vengono uniti in un intervallo solo.
export function insiemeDaiSegni(critici: number[], segnoIn: (x: number) => -1 | 0 | 1 | null, verso: Verso): Intervallo[] {
  const p = [...new Set(critici.map(pulisci))].sort((x, y) => x - y);
  // I tratti: (−∞; p0), {p0}, (p0; p1), {p1}, …, (pn; +∞).
  type Pezzo = { da: number; a: number; punto: boolean };
  const pezzi: Pezzo[] = [];
  let prima = -Infinity;
  for (const v of p) {
    pezzi.push({ da: prima, a: v, punto: false });
    pezzi.push({ da: v, a: v, punto: true });
    prima = v;
  }
  pezzi.push({ da: prima, a: Infinity, punto: false });
  const prova = (q: Pezzo): number => {
    if (q.punto) return q.da;
    if (q.da === -Infinity && q.a === Infinity) return 0;
    if (q.da === -Infinity) return q.a - 1;
    if (q.a === Infinity) return q.da + 1;
    return (q.da + q.a) / 2;
  };
  const buoni = pezzi.map((q) => {
    const s = segnoIn(prova(q));
    return s !== null && vale(s, verso);
  });
  const out: Intervallo[] = [];
  let i = 0;
  while (i < pezzi.length) {
    if (!buoni[i]) { i++; continue; }
    let j = i;
    while (j + 1 < pezzi.length && buoni[j + 1]) j++;
    const primo = pezzi[i];
    const ultimo = pezzi[j];
    out.push({
      da: primo.da,
      a: ultimo.a,
      daIncluso: primo.punto && Number.isFinite(primo.da),
      aIncluso: ultimo.punto && Number.isFinite(ultimo.a),
    });
    i = j + 1;
  }
  return out;
}

// ax² + bx + c (verso) 0.
export function risolviDisequazione(t: Trinomio, verso: Verso): Intervallo[] {
  controlla(t);
  return insiemeDaiSegni(soluzioni(t), (x) => segno(valore(t, x)), verso);
}

// Un numero sta nell'insieme?
export function contiene(insieme: Intervallo[], x: number): boolean {
  return insieme.some((q) => (x > q.da || (q.daIncluso && x === q.da)) && (x < q.a || (q.aIncluso && x === q.a)));
}

// ---------------------------------------------------------------------------
// La tabella dei segni
// ---------------------------------------------------------------------------

// Un fattore di primo grado m·x + q, con il suo nome come si scrive (« x − 1 »).
export type Fattore = { m: number; q: number; nome: string };

export function zeroDi(f: Fattore): number {
  if (f.m === 0) throw new Error('un fattore costante non ha uno zero');
  return pulisci(-f.q / f.m);
}

// La tabella dei segni di un prodotto (e, se ci sono, di un quoziente): i
// punti critici in ordine, per ogni fattore il segno in ogni tratto, e la
// riga finale. Nei punti critici un fattore al numeratore vale 0, uno al
// denominatore rende il quoziente impossibile (null).
export type TabellaSegni = {
  punti: number[];
  righe: { nome: string; denominatore: boolean; segni: (-1 | 1)[]; zero: number }[];
  risultato: (-1 | 1)[];
  neiPunti: (0 | null)[];
};

export function tabellaSegni(numeratore: Fattore[], denominatore: Fattore[] = []): TabellaSegni {
  const tutti = [...numeratore.map((f) => ({ f, den: false })), ...denominatore.map((f) => ({ f, den: true }))];
  const punti = [...new Set(tutti.map(({ f }) => zeroDi(f)))].sort((x, y) => x - y);
  const prove = [
    ...(punti.length ? [punti[0] - 1] : [0]),
    ...punti.slice(1).map((v, i) => (punti[i] + v) / 2),
    ...(punti.length ? [punti[punti.length - 1] + 1] : []),
  ];
  const righe = tutti.map(({ f, den }) => ({
    nome: f.nome,
    denominatore: den,
    zero: zeroDi(f),
    segni: prove.map((x) => (f.m * x + f.q > 0 ? 1 : -1) as -1 | 1),
  }));
  const risultato = prove.map((_, k) => righe.reduce((s: number, r) => s * r.segni[k], 1) as -1 | 1);
  const neiPunti = punti.map((p) => (righe.some((r) => r.denominatore && r.zero === p) ? null : 0)) as (0 | null)[];
  return { punti, righe, risultato, neiPunti };
}

// Le soluzioni lette dalla tabella dei segni, con il verso richiesto.
export function soluzioniDallaTabella(t: TabellaSegni, verso: Verso): Intervallo[] {
  const segnoIn = (x: number): -1 | 0 | 1 | null => {
    const k = t.punti.findIndex((p) => p === x);
    if (k >= 0) return t.neiPunti[k];
    let tratto = t.punti.findIndex((p) => x < p);
    if (tratto < 0) tratto = t.punti.length;
    return t.risultato[tratto];
  };
  return insiemeDaiSegni(t.punti, segnoIn, verso);
}

// ---------------------------------------------------------------------------
// Scrivere le soluzioni come le scrive ogni lingua
// ---------------------------------------------------------------------------

export type Lingua = 'it' | 'fr' | 'de' | 'en';

// Un numero con il segno meno tipografico e la virgola decimale dove si usa.
export function numeroIn(v: number, lang: Lingua): string {
  if (v === Infinity) return '+∞';
  if (v === -Infinity) return '−∞';
  const r = pulisci(v);
  const s = String(Math.abs(r));
  const dec = lang === 'it' || lang === 'fr' ? s.replace('.', ',') : s;
  return (r < 0 ? '−' : '') + dec;
}

// La notazione degli intervalli: in italiano, francese e tedesco con le
// parentesi quadre girate (]2; 3[), come si usa in Svizzera; in inglese con
// le tonde e la virgola ((2, 3)). Un insieme vuoto è ∅, tutta la retta ℝ.
export function scriviIntervalli(insieme: Intervallo[], lang: Lingua): string {
  if (insieme.length === 0) return '∅';
  if (insieme.length === 1 && insieme[0].da === -Infinity && insieme[0].a === Infinity) return 'ℝ';
  return insieme
    .map((q) => {
      if (q.da === q.a) return `{${numeroIn(q.da, lang)}}`;
      if (lang === 'en') return `${q.daIncluso ? '[' : '('}${numeroIn(q.da, lang)}, ${numeroIn(q.a, lang)}${q.aIncluso ? ']' : ')'}`;
      return `${q.daIncluso ? '[' : ']'}${numeroIn(q.da, lang)}; ${numeroIn(q.a, lang)}${q.aIncluso ? ']' : '['}`;
    })
    .join(' ∪ ');
}

const OPPURE: Record<Lingua, string> = { it: 'oppure', fr: 'ou', de: 'oder', en: 'or' };

// Le stesse soluzioni scritte con le disuguaglianze: « x < 2 oppure x > 3 »,
// « −1 ≤ x ≤ 3 », « x ≠ 2 ».
export function scriviDisuguaglianze(insieme: Intervallo[], lang: Lingua): string {
  if (insieme.length === 0) return '∅';
  if (insieme.length === 1 && insieme[0].da === -Infinity && insieme[0].a === Infinity) return 'ℝ';
  // Tutta la retta tranne un punto: x ≠ p.
  if (insieme.length === 2 && insieme[0].da === -Infinity && insieme[1].a === Infinity && insieme[0].a === insieme[1].da && !insieme[0].aIncluso && !insieme[1].daIncluso) {
    return `x ≠ ${numeroIn(insieme[0].a, lang)}`;
  }
  return insieme
    .map((q) => {
      if (q.da === q.a) return `x = ${numeroIn(q.da, lang)}`;
      const sx = q.daIncluso ? '≤' : '<';
      const dx = q.aIncluso ? '≤' : '<';
      if (q.da === -Infinity) return `x ${q.aIncluso ? '≤' : '<'} ${numeroIn(q.a, lang)}`;
      if (q.a === Infinity) return `x ${q.daIncluso ? '≥' : '>'} ${numeroIn(q.da, lang)}`;
      return `${numeroIn(q.da, lang)} ${sx} x ${dx} ${numeroIn(q.a, lang)}`;
    })
    .join(` ${OPPURE[lang]} `);
}

// Il trinomio scritto come si scrive a scuola: « x² − 5x + 6 », « −x² + 4 »,
// « 2x² − 3x ».
export function scriviTrinomio(t: Trinomio, lang: Lingua = 'it'): string {
  controlla(t);
  const termine = (k: number, lettera: string, primo: boolean): string => {
    if (k === 0) return '';
    const segnoK = k < 0 ? '−' : '+';
    const ass = Math.abs(k);
    const cifra = lettera && ass === 1 ? '' : numeroIn(ass, lang);
    const corpo = `${cifra}${lettera}`;
    if (primo) return k < 0 ? `−${corpo}` : corpo;
    return ` ${segnoK} ${corpo}`;
  };
  return `${termine(t.a, 'x²', true)}${termine(t.b, 'x', false)}${termine(t.c, '', false)}`;
}
