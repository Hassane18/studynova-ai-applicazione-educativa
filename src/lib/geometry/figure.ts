// Le figure didattiche di geometria: primitive pure, nessuna dipendenza da React.
//
// Una figura è un elenco di primitive disegnate in un riquadro di coordinate
// proprio (0,0 in alto a sinistra, come in SVG). Chi la disegna — lo schermo con
// react-native-svg, oppure il PDF con una stringa SVG — riceve le stesse
// primitive, quindi la figura che lo studente vede e quella che stampa non
// possono divergere.
//
// I colori non si scrivono qui. Qui si dice il RUOLO ('blu', 'rosso', 'tenue'),
// e chi disegna sceglie la tinta vera dal tema: così la stessa figura funziona
// sul chiaro e sullo scuro senza essere ridisegnata.

export type Punto = { x: number; y: number };

// I ruoli di colore. Sono pochi di proposito: una figura didattica con otto
// colori non si legge più.
export type Tinta =
  | 'base'    // linee e testo normali
  | 'tenue'   // griglie, linee di costruzione
  | 'blu'     // prima grandezza in evidenza
  | 'verde'   // seconda grandezza
  | 'rosso'   // terza grandezza, di solito il risultato
  | 'ocra'    // angoli
  | 'viola'   // note e richiami
  | 'arancio' // quarta grandezza: in chimica gli elettroni, in fisica l'energia
  | 'celeste' // acqua, gas, freddo
  | 'rosa'    // evidenziazione
  | 'grigio'  // particelle neutre, parti senza carica
  | 'giallo'  // luce, sole, calore
  | 'pieno'       // il riempimento chiaro della figura (azzurro)
  | 'pienoVerde'  // gli altri riempimenti chiari, per distinguere due regioni
  | 'pienoRosso'
  | 'pienoOcra'
  | 'pienoViola'
  | 'chiaro'      // bianco fisso, anche nel tema scuro: una cosa bianca davvero (atomo di idrogeno, quadrante, foglio)
  // Tre ruoli per il tema scuro, che nel tema chiaro hanno esattamente i
  // colori di prima. Il bianco fisso resta bianco di notte, mentre 'base' e
  // 'tenue' diventano chiari: sopra una cosa bianca sparirebbero.
  | 'sfondo'          // il colore del riquadro della figura: copre un filo dietro un simbolo, riempie una cella vuota
  | 'inchiostro'      // nero fisso: scritte e disegni SOPRA una cosa bianca
  | 'inchiostroTenue';// grigio fisso: righe sottili sopra una cosa bianca

export type Ancora = 'inizio' | 'mezzo' | 'fine';

// Le primitive di base: queste sanno disegnarle entrambi i disegnatori.
export type PrimBase =
  | { t: 'poly'; punti: Punto[]; riempi?: Tinta; bordo?: Tinta; spessore?: number; chiusa?: boolean; tratteggio?: boolean }
  | { t: 'linea'; da: Punto; a: Punto; tinta?: Tinta; spessore?: number; tratteggio?: boolean }
  | { t: 'cerchio'; c: Punto; r: number; riempi?: Tinta; bordo?: Tinta; spessore?: number; tratteggio?: boolean }
  | { t: 'ellisse'; c: Punto; rx: number; ry: number; riempi?: Tinta; bordo?: Tinta; spessore?: number; tratteggio?: boolean }
  | { t: 'path'; d: string; riempi?: Tinta; bordo?: Tinta; spessore?: number; tratteggio?: boolean }
  | {
      t: 'testo';
      p: Punto;
      testo: string;
      // Chiave del dizionario: la parola viene tradotta da chi disegna. Le
      // lettere e i numeri non ne hanno bisogno e viaggiano in « testo ».
      chiave?: string;
      tinta?: Tinta;
      corpo?: number;
      peso?: 'normale' | 'forte';
      corsivo?: boolean;
      ancora?: Ancora;
    };

// Le primitive comode: si scrivono in una riga e si espandono in primitive di
// base. Servono perché « metti una quota da qui a qui » capita in ogni figura,
// e ricostruirla a mano ogni volta porterebbe a frecce storte.
export type PrimComoda =
  // Il quadratino dell'angolo retto nel vertice v, fra i lati verso a e verso b.
  | { t: 'angoloRetto'; v: Punto; a: Punto; b: Punto; lato?: number; tinta?: Tinta }
  // L'archetto che segna un angolo, con la sua etichetta (30°, α...).
  | { t: 'angolo'; v: Punto; a: Punto; b: Punto; r?: number; testo?: string; chiave?: string; tinta?: Tinta }
  // Una misura con le frecce alle estremità, spostata di « scarto » dal segmento.
  | { t: 'quota'; da: Punto; a: Punto; testo: string; chiave?: string; tinta?: Tinta; scarto?: number; corpo?: number }
  // Una freccia semplice, per indicare un pezzo della figura.
  | { t: 'freccia'; da: Punto; a: Punto; tinta?: Tinta; spessore?: number }
  // I trattini che dicono « questi lati sono uguali »: uno, due o tre.
  | { t: 'segni'; da: Punto; a: Punto; quanti?: number; tinta?: Tinta };

export type Prim = PrimBase | PrimComoda;

export type Figura = {
  // Il riquadro in cui la figura è disegnata. Le proporzioni contano: chi la
  // mostra ne ricava il rapporto fra larghezza e altezza.
  w: number;
  h: number;
  prims: Prim[];
  // Una riga di didascalia sotto il disegno, tradotta se è una chiave.
  didascalia?: string;
  didascaliaChiave?: string;
};

// ---------------------------------------------------------------------------
// Geometria di servizio
// ---------------------------------------------------------------------------

const GRADI = Math.PI / 180;

function meno(a: Punto, b: Punto): Punto {
  return { x: a.x - b.x, y: a.y - b.y };
}

function lunghezza(v: Punto): number {
  return Math.hypot(v.x, v.y);
}

function versore(v: Punto): Punto {
  const l = lunghezza(v) || 1;
  return { x: v.x / l, y: v.y / l };
}

function perpendicolare(v: Punto): Punto {
  return { x: -v.y, y: v.x };
}

function piu(a: Punto, b: Punto, k = 1): Punto {
  return { x: a.x + b.x * k, y: a.y + b.y * k };
}

function mezzo(a: Punto, b: Punto): Punto {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// Arrotonda a un decimale: le coordinate SVG non hanno bisogno di più
// precisione, e il file resta leggero.
function n(v: number): string {
  return String(Math.round(v * 10) / 10);
}

export function puntoSuCerchio(c: Punto, r: number, gradi: number): Punto {
  return { x: c.x + r * Math.cos(gradi * GRADI), y: c.y - r * Math.sin(gradi * GRADI) };
}

// L'arco da un angolo all'altro, in gradi, antiorario come in matematica.
// Serve a entrambi i disegnatori, quindi sta qui e non in uno dei due.
export function arcoPath(c: Punto, r: number, da: number, a: number, versoCentro = false): string {
  const p1 = puntoSuCerchio(c, r, da);
  const p2 = puntoSuCerchio(c, r, a);
  const ampio = Math.abs(a - da) > 180 ? 1 : 0;
  // In SVG l'asse y punta in basso, quindi il verso dell'arco si inverte.
  const verso = a > da ? 0 : 1;
  const arco = `A ${n(r)} ${n(r)} 0 ${ampio} ${verso} ${n(p2.x)} ${n(p2.y)}`;
  if (!versoCentro) return `M ${n(p1.x)} ${n(p1.y)} ${arco}`;
  return `M ${n(c.x)} ${n(c.y)} L ${n(p1.x)} ${n(p1.y)} ${arco} Z`;
}

// La punta di una freccia: un triangolino pieno con la punta in « a ».
function puntaFreccia(da: Punto, a: Punto, misura: number): Punto[] {
  const d = versore(meno(a, da));
  const p = perpendicolare(d);
  const base = piu(a, d, -misura);
  return [a, piu(base, p, misura * 0.38), piu(base, p, -misura * 0.38)];
}

// ---------------------------------------------------------------------------
// Espansione
// ---------------------------------------------------------------------------

// Trasforma le primitive comode in primitive di base. Dopo questo passaggio
// chi disegna ha un lavoro semplice: poligoni, linee, cerchi, archi e testo.
export function espandi(prims: readonly Prim[]): PrimBase[] {
  const out: PrimBase[] = [];
  for (const p of prims) {
    switch (p.t) {
      case 'angoloRetto': {
        const lato = p.lato ?? 7;
        const va = versore(meno(p.a, p.v));
        const vb = versore(meno(p.b, p.v));
        const p1 = piu(p.v, va, lato);
        const p3 = piu(p.v, vb, lato);
        const p2 = { x: p1.x + vb.x * lato, y: p1.y + vb.y * lato };
        out.push({ t: 'poly', punti: [p1, p2, p3], bordo: p.tinta ?? 'base', spessore: 1.4, chiusa: false });
        break;
      }
      case 'angolo': {
        const r = p.r ?? 16;
        const ga = Math.atan2(p.v.y - p.a.y, p.a.x - p.v.x) / GRADI;
        const gb = Math.atan2(p.v.y - p.b.y, p.b.x - p.v.x) / GRADI;
        let da = ga;
        let a = gb;
        // Si disegna sempre l'angolo minore dei due: è quello che si intende.
        if (Math.abs(a - da) > 180) {
          if (a > da) a -= 360;
          else da -= 360;
        }
        out.push({ t: 'path', d: arcoPath(p.v, r, da, a), bordo: p.tinta ?? 'ocra', spessore: 1.6 });
        if (p.testo || p.chiave) {
          const meta = (da + a) / 2;
          const et = puntoSuCerchio(p.v, r + 11, meta);
          out.push({
            t: 'testo',
            p: et,
            testo: p.testo ?? '',
            chiave: p.chiave,
            tinta: p.tinta ?? 'ocra',
            corpo: 11,
            peso: 'forte',
            ancora: 'mezzo',
          });
        }
        break;
      }
      case 'quota': {
        const scarto = p.scarto ?? 0;
        const d = versore(meno(p.a, p.da));
        const perp = perpendicolare(d);
        const A = piu(p.da, perp, scarto);
        const B = piu(p.a, perp, scarto);
        const tinta = p.tinta ?? 'base';
        // Le stanghette che collegano la quota al segmento misurato.
        if (scarto !== 0) {
          out.push({ t: 'linea', da: p.da, a: A, tinta, spessore: 0.8, tratteggio: true });
          out.push({ t: 'linea', da: p.a, a: B, tinta, spessore: 0.8, tratteggio: true });
        }
        out.push({ t: 'linea', da: A, a: B, tinta, spessore: 1.4 });
        out.push({ t: 'poly', punti: puntaFreccia(B, A, 6), riempi: tinta });
        out.push({ t: 'poly', punti: puntaFreccia(A, B, 6), riempi: tinta });
        // L'etichetta sta dalla parte esterna della quota. Il punto non basta:
        // conta anche da che parte il testo cresce. Su una quota verticale un
        // testo centrato finirebbe a cavallo della freccia, quindi lo si ancora
        // dal lato giusto e cresce verso l'esterno, lontano dal disegno.
        const verso = Math.sign(scarto || 1);
        const fuori = piu(mezzo(A, B), perp, verso);
        const orizzontale = Math.abs(perp.x) > 0.7;
        const ancora: Ancora = orizzontale ? (perp.x * verso > 0 ? 'inizio' : 'fine') : 'mezzo';
        const centro = piu(mezzo(A, B), perp, verso * (orizzontale ? 5 : 9));
        void fuori;
        out.push({
          t: 'testo',
          p: centro,
          testo: p.testo,
          chiave: p.chiave,
          tinta,
          corpo: p.corpo ?? 12,
          peso: 'forte',
          ancora,
        });
        break;
      }
      case 'freccia': {
        const tinta = p.tinta ?? 'base';
        const d = versore(meno(p.a, p.da));
        const fine = piu(p.a, d, -5);
        out.push({ t: 'linea', da: p.da, a: fine, tinta, spessore: p.spessore ?? 1.6 });
        out.push({ t: 'poly', punti: puntaFreccia(p.da, p.a, 7), riempi: tinta });
        break;
      }
      case 'segni': {
        const quanti = p.quanti ?? 1;
        const c = mezzo(p.da, p.a);
        const d = versore(meno(p.a, p.da));
        const perp = perpendicolare(d);
        const tinta = p.tinta ?? 'base';
        for (let i = 0; i < quanti; i++) {
          const scostamento = (i - (quanti - 1) / 2) * 4;
          const centro = piu(c, d, scostamento);
          out.push({
            t: 'linea',
            da: piu(centro, perp, 4),
            a: piu(centro, perp, -4),
            tinta,
            spessore: 1.6,
          });
        }
        break;
      }
      default:
        out.push(p);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Il catalogo
// ---------------------------------------------------------------------------

// Registrato in figureCatalogo.ts, per tenere questo file leggibile.
const CATALOGO = new Map<string, Figura>();

export function registra(nome: string, fig: Figura): void {
  CATALOGO.set(nome, fig);
}

export function figura(nome: string): Figura | null {
  return CATALOGO.get(nome) ?? null;
}

export function nomiFigure(): string[] {
  return [...CATALOGO.keys()].sort();
}

// ---------------------------------------------------------------------------
// Il segnaposto dentro il testo
// ---------------------------------------------------------------------------

// Una riga del testo di una lezione che contiene soltanto [fig:nome] diventa un
// disegno. Soltanto: se nella riga c'è anche del testo, resta una riga di testo,
// perché una figura larga quanto lo schermo non sta in mezzo a una frase.
const SEGNAPOSTO = /^\s*\[fig:([a-z0-9-]+)\]\s*$/i;

export function nomeFiguraDiRiga(riga: string): string | null {
  const m = SEGNAPOSTO.exec(riga);
  return m ? m[1].toLowerCase() : null;
}

// Vero se da qualche parte nel testo c'è un segnaposto: serve a chi deve
// decidere in fretta se vale la pena di guardare riga per riga.
export function haFigure(testo: string): boolean {
  return /\[fig:[a-z0-9-]+\]/i.test(testo);
}

// Toglie i segnaposti da un testo, per i posti che non sanno disegnare (un
// titolo, un'anteprima di una riga, il confronto di una risposta).
export function senzaFigure(testo: string): string {
  return testo
    .split('\n')
    .filter((riga) => nomeFiguraDiRiga(riga) === null)
    .join('\n')
    .replace(/\[fig:[a-z0-9-]+\]/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
