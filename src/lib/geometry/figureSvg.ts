// La stessa figura, scritta come stringa SVG per la carta (le schede in PDF).
//
// Usa le stesse primitive del disegno a schermo: se un giorno una figura cambia,
// cambia in tutti e due i posti insieme. Qui i colori sono fissi, perché la
// carta è sempre bianca e non ha un tema scuro.
import { espandi, figura, type PrimBase, type Tinta } from './figure';
// I cataloghi si registrano quando il modulo viene caricato.
import './figureCatalogo';
import './figureSolidi';
import './figureEsercizi';
import './figurePiano';
import './figurePianoEsercizi';
import './figureChimica';
import './figureBiologia';
import './figureFisica';
import './figureNumeri';
import './figureMisure';
import './figureRapporti';
import './figureEquazioni';
import './figureStatistica';
import './figureGeografia';
import './figureStoria';
import './figureInformatica';
import './figureScienze';
import './figureEconomia';
import './figureCivica';
import './figureMusica';
import './figureElementi';
import './figureSecondoGrado';
import './figureEquazioniLiceo';
import './figureFunzioni';
import './figureInsiemi';
import './figureCalcoloAlgebrico';
import './figureStatisticaLiceo';
import './figureGeometriaEuclidea';
import './figureTrigonometria';
import './figureEsponenziali';
import './figureVettori';
import './figureProbabilita';
import './figureAnalisi';
import './figureVariabili';
import './figureSpazio';
import './figureDerivate';
import './figureIntegrali';
import './figureNormale';
import './figureDisegno';
import './figureFisicaP1';
import './figureFisicaP2';
import './figureFisicaP3';
import './figureFisicaP4';
import './figureFisicaP5';
import './figureFisicaP6';
import './figureFisicaP7';
import './figureFisicaP8';
import './figureFisicaP9';
import './figureFisicaP10';
import './figureFisicaP11';
import './figureCantoni';

const COLORI: Record<Tinta, string> = {
  base: '#17171C',
  tenue: '#9CA3AF',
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
  pieno: '#DBEAFE',
  pienoVerde: '#DCFCE7',
  pienoRosso: '#FEE2E2',
  pienoOcra: '#FEF3C7',
  pienoViola: '#EDE9FE',
  chiaro: '#FFFFFF',
  // La carta è sempre bianca: qui i tre ruoli del tema scuro hanno gli stessi
  // colori di 'chiaro', 'base' e 'tenue', e la scheda stampata non cambia.
  sfondo: '#FFFFFF',
  inchiostro: '#17171C',
  inchiostroTenue: '#9CA3AF',
};

function tinta(t: Tinta | undefined, difetto = COLORI.base): string {
  return t ? COLORI[t] : difetto;
}

function esc(testo: string): string {
  return testo
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function tratto(p: PrimBase): string {
  if (p.t === 'testo' || !p.tratteggio) return '';
  return ' stroke-dasharray="6,4"';
}

function uno(p: PrimBase, etichetta: (testo: string, chiave?: string) => string): string {
  switch (p.t) {
    case 'poly': {
      const punti = p.punti.map((q) => `${q.x},${q.y}`).join(' ');
      const riempi = p.riempi ? tinta(p.riempi) : 'none';
      const bordo = p.bordo ? tinta(p.bordo) : 'none';
      const tag = p.chiusa === false ? 'polyline' : 'polygon';
      const dentro = p.chiusa === false ? 'none' : riempi;
      return `<${tag} points="${punti}" fill="${dentro}" stroke="${bordo}" stroke-width="${p.spessore ?? 1.6}" stroke-linejoin="round" stroke-linecap="round"${tratto(p)}/>`;
    }
    case 'linea':
      return `<line x1="${p.da.x}" y1="${p.da.y}" x2="${p.a.x}" y2="${p.a.y}" stroke="${tinta(p.tinta)}" stroke-width="${p.spessore ?? 1.6}" stroke-linecap="round"${tratto(p)}/>`;
    case 'cerchio':
      return `<circle cx="${p.c.x}" cy="${p.c.y}" r="${p.r}" fill="${p.riempi ? tinta(p.riempi) : 'none'}" stroke="${p.bordo ? tinta(p.bordo) : 'none'}" stroke-width="${p.spessore ?? 1.6}"${tratto(p)}/>`;
    case 'ellisse':
      return `<ellipse cx="${p.c.x}" cy="${p.c.y}" rx="${p.rx}" ry="${p.ry}" fill="${p.riempi ? tinta(p.riempi) : 'none'}" stroke="${p.bordo ? tinta(p.bordo) : 'none'}" stroke-width="${p.spessore ?? 1.6}"${tratto(p)}/>`;
    case 'path':
      return `<path d="${p.d}" fill="${p.riempi ? tinta(p.riempi) : 'none'}" stroke="${p.bordo ? tinta(p.bordo) : 'none'}" stroke-width="${p.spessore ?? 1.6}" stroke-linecap="round"${tratto(p)}/>`;
    case 'testo': {
      const corpo = p.corpo ?? 12;
      const ancora = p.ancora === 'inizio' ? 'start' : p.ancora === 'fine' ? 'end' : 'middle';
      const peso = p.peso === 'forte' ? ' font-weight="700"' : '';
      const corsivo = p.corsivo ? ' font-style="italic"' : '';
      return `<text x="${p.p.x}" y="${p.p.y + corpo * 0.35}" fill="${tinta(p.tinta)}" font-size="${corpo}" text-anchor="${ancora}"${peso}${corsivo}>${esc(etichetta(p.testo, p.chiave))}</text>`;
    }
    default:
      return '';
  }
}

// Il disegno pronto da mettere in una pagina HTML. Se la figura non esiste
// restituisce una stringa vuota: una scheda senza un disegno si stampa lo
// stesso, una scheda con un messaggio d'errore in mezzo no.
export function figuraSvg(nome: string, traduci?: (chiave: string) => string): string {
  const fig = figura(nome);
  if (!fig) return '';
  const etichetta = (testo: string, chiave?: string): string => {
    if (!chiave) return testo;
    const parola = traduci ? traduci(chiave) : '';
    if (!parola) return testo;
    return testo ? `${testo} ${parola}` : parola;
  };
  const corpo = espandi(fig.prims)
    .map((p) => uno(p, etichetta))
    .join('');
  return `<svg class="fig" viewBox="0 0 ${fig.w} ${fig.h}" width="${fig.w}" height="${fig.h}" xmlns="http://www.w3.org/2000/svg" role="img">${corpo}</svg>`;
}
