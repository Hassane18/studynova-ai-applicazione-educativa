// Colore principale di ogni materia: serve per l'intestazione del laboratorio e per i pulsanti.
// Sopra ci va scritto in bianco, quindi ogni colore deve essere abbastanza scuro:
// il bianco su un colore chiaro si legge male. Sei di questi sono stati
// approfonditi per questo motivo, restando nella stessa famiglia di colore.
const ACCENT: Record<string, string> = {
  matematica: '#2563EB',
  fisica: '#0E7490',
  chimica: '#7C3AED',
  biologia: '#15803D',
  scienze: '#4D7C0F',
  geografia: '#0369A1',
  storia: '#B45309',
  inglese: '#E11D48',
  francese: '#DB2777',
  italiano: '#4F46E5',
  tedesco: '#475569',
  informatica: '#0F766E',
  economia: '#A16207',
  'educazione-civica': '#C2410C',
  letteratura: '#9333EA',
  arte: '#C026D3',
  musica: '#DC2626',
};

export function subjectAccent(id: string): string {
  return ACCENT[id] ?? '#4F46E5';
}
