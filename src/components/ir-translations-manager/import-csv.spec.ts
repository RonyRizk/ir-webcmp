import { importSetupEntriesCsv } from './import-csv';
import { Blob } from 'buffer';

describe('importing setup entries from CSV', () => {
  it('sends the file to Setup as base64 under the chosen language', async () => {
    const requested: unknown[] = [];
    const service = {
      importSetupEntriesFromCSV: async (params: { language: string; csv_base64: string }) => {
        requested.push(params);
        return 'ok';
      },
    };
    const file = new Blob(['CODE_NAME,AR\nLcz_Save,حفظ\n'], { type: 'text/csv' });

    await importSetupEntriesCsv(service, 'ar', file);

    // base64 of the UTF-8 bytes of "CODE_NAME,AR\nLcz_Save,حفظ\n"
    expect(requested).toEqual([{ language: 'AR', csv_base64: 'Q09ERV9OQU1FLEFSCkxjel9TYXZlLNit2YHYuAo=' }]);
  });

  it('rejects an empty file without calling Setup', async () => {
    const requested: unknown[] = [];
    const service = {
      importSetupEntriesFromCSV: async (params: { language: string; csv_base64: string }) => {
        requested.push(params);
        return 'ok';
      },
    };

    await expect(importSetupEntriesCsv(service, 'fr', new Blob([]))).rejects.toThrow();

    expect(requested).toEqual([]);
  });
});
