import type { SetupService } from '@/services/setup';

type CsvImporter = Pick<SetupService, 'importSetupEntriesFromCSV'>;
/** A picked `File` in the browser — only what's read from it, so specs can pass Node's `Blob`. */
type CsvFile = Pick<Blob, 'size' | 'arrayBuffer'>;

/**
 * Raw bytes → base64, so the file reaches Setup exactly as written (UTF-8, BOM and all).
 * Chunked because spreading a whole file into `String.fromCharCode` overflows the call stack.
 */
async function toBase64(file: CsvFile): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

/**
 * Imports one language's setup entries from a CSV the user picked. Language codes go up
 * upper-cased, as Export_Setup_Entries_To_CSV expects too.
 */
export async function importSetupEntriesCsv(service: CsvImporter, languageCode: string, file: CsvFile): Promise<string> {
  const language = languageCode.toUpperCase();
  if (file.size === 0) {
    throw new Error('The selected CSV file is empty');
  }
  return service.importSetupEntriesFromCSV({ language, csv_base64: await toBase64(file) });
}
