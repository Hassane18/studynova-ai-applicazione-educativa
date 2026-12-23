// Creazione dei PDF: sul telefono il file si condivide, sul web si apre la finestra di stampa (da cui si salva in PDF).
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export async function exportHtmlAsPdf(html: string, name: string): Promise<void> {
  const result = await Print.printToFileAsync({ html });
  if (Platform.OS === 'web') return;
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(result.uri, { UTI: '.pdf', mimeType: 'application/pdf', dialogTitle: name });
  }
}
