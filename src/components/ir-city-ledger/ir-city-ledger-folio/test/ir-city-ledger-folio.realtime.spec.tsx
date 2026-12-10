import { newSpecPage, SpecPage } from '@stencil/core/testing';

// uuid ships ESM only, which this jest setup can't parse.
let mockUuid = 0;
jest.mock('uuid', () => ({ v4: () => `uuid-${++mockUuid}` }));

// Boundary fakes: the socket and the city-ledger HTTP API. Everything in between is real.
let pushRealtime: (msg: { reason: string; payload: unknown }) => Promise<void>;
jest.mock('../../../../services/realtime/realtime.service', () => ({
  realtimeService: {
    subscribe: jest.fn((_propertyId: number, handler: (msg: { reason: string; payload: unknown }) => Promise<void>) => {
      pushRealtime = handler;
      return () => {};
    }),
  },
}));

const fetchCL = jest.fn();
const getCLStatement = jest.fn();
jest.mock('../../../../services/city-ledger', () => ({
  CityLedgerService: jest.fn().mockImplementation(() => ({ fetchCL, getCLStatement })),
}));

import { IrCityLedgerFolio } from '../ir-city-ledger-folio';
import type { FolioRow } from '../types';

const AGENCY_ID = 7;

const openingBalance = {
  CL_TX_ID: 42,
  TRAVEL_AGENCY_ID: AGENCY_ID,
  CL_TX_TYPE_CODE: 'OB',
  CATEGORY: 'Opening Balance',
  SERVICE_DATE: '2026-12-01',
  DESCRIPTION: 'Opening balance',
  DEBIT: 500,
  CREDIT: 0,
  RUNNING_BALANCE: 500,
  IS_LOCKED: false,
  IS_HOLD: false,
  BOOK_NBR: null,
  DOC_NUMBER: null,
  EXTERNAL_REF: null,
};

async function renderFolio(): Promise<SpecPage> {
  const page = await newSpecPage({ components: [IrCityLedgerFolio], html: `<div></div>` });
  const folio = page.doc.createElement('ir-city-ledger-folio') as any;
  folio.propertyId = 1;
  folio.agent = { id: AGENCY_ID };
  page.body.appendChild(folio);
  await page.waitForChanges();
  return page;
}

async function applyFilters(page: SpecPage) {
  const filters = page.body.querySelector('ir-city-ledger-folio-filters');
  filters.dispatchEvent(new CustomEvent('applyFilters', { detail: { fromDate: '2026-12-01', toDate: '2026-12-31' } }));
  await new Promise(r => setTimeout(r, 0));
  await page.waitForChanges();
}

// The table isn't registered here, so Stencil sets object props as properties and primitive props as attributes.
function table(page: SpecPage) {
  const el = page.body.querySelector('ir-city-ledger-folio-table') as unknown as HTMLElement & { data: FolioRow[] };
  return { data: el.data, totalCount: Number(el.getAttribute('totalCount')) };
}

describe('ir-city-ledger-folio realtime sync', () => {
  beforeEach(() => {
    fetchCL.mockReset();
    getCLStatement.mockReset();
    getCLStatement.mockResolvedValue({ STARTING_BALANCE: 0, ENDING_BALANCE: 500 });
  });

  it('shows a created entry once when its CL_TX_CREATED arrives after the refetch already loaded it', async () => {
    fetchCL.mockResolvedValue({ My_Cl_tx: [openingBalance], TOTAL_COUNT: 1 });
    const page = await renderFolio();

    await applyFilters(page);
    await pushRealtime({ reason: 'CL_TX_CREATED', payload: { ...openingBalance } });
    await page.waitForChanges();

    expect(table(page).data.filter(r => r._raw.CL_TX_ID === 42)).toHaveLength(1);
    expect(table(page).totalCount).toBe(1);
  });

  it('keeps an entry created by someone else while a reload sent before its save is still in flight', async () => {
    let resolveFetch: (value: unknown) => void;
    fetchCL.mockReturnValue(new Promise(r => (resolveFetch = r)));
    const page = await renderFolio();

    await applyFilters(page);
    await pushRealtime({ reason: 'CL_TX_CREATED', payload: { ...openingBalance } });
    // The reload was answered before tx 42 was saved, so it doesn't contain it.
    resolveFetch({ My_Cl_tx: [], TOTAL_COUNT: 0 });
    await new Promise(r => setTimeout(r, 0));
    await page.waitForChanges();

    expect(table(page).data.filter(r => r._raw.CL_TX_ID === 42)).toHaveLength(1);
    expect(table(page).totalCount).toBe(1);
  });

  it('tells its parent the entries changed when an entry is saved, so account totals can be refreshed', async () => {
    fetchCL.mockResolvedValue({ My_Cl_tx: [openingBalance], TOTAL_COUNT: 1 });
    const page = await renderFolio();
    const entriesChanged = jest.fn();
    page.body.querySelector('ir-city-ledger-folio').addEventListener('folioEntriesChanged', entriesChanged);

    page.body.querySelector('ir-city-ledger-transaction-drawer').dispatchEvent(new CustomEvent('transactionSaved'));
    await page.waitForChanges();

    expect(entriesChanged).toHaveBeenCalledTimes(1);
  });

  it('shows the latest reload when an older reload is answered after it', async () => {
    let resolveOlder: (value: unknown) => void;
    let resolveNewer: (value: unknown) => void;
    fetchCL.mockReturnValueOnce(new Promise(r => (resolveOlder = r))).mockReturnValueOnce(new Promise(r => (resolveNewer = r)));
    const page = await renderFolio();

    await applyFilters(page);
    await applyFilters(page);
    resolveNewer({ My_Cl_tx: [openingBalance], TOTAL_COUNT: 1 });
    await new Promise(r => setTimeout(r, 0));
    resolveOlder({ My_Cl_tx: [], TOTAL_COUNT: 0 });
    await new Promise(r => setTimeout(r, 0));
    await page.waitForChanges();

    expect(table(page).data.map(r => r._raw.CL_TX_ID)).toEqual([42]);
    expect(table(page).totalCount).toBe(1);
  });
});
