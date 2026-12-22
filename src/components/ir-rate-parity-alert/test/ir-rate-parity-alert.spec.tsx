import { newSpecPage, type SpecPage } from '@stencil/core/testing';
import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import moment from 'moment';

// Services reach axios (ESM), which this jest setup can't parse, so the HTTP boundary is replaced at the service module.
const mockApiClient = { setBaseUrl: jest.fn(), setApiClient: jest.fn() };
const mockSystemService = { getExposedOtaRateParityAlert: jest.fn() };
const mockLocaleController = { language: 'en', load: jest.fn(() => Promise.resolve()) };

jest.mock('../../../models/ApiClient', () => ({ __esModule: true, default: jest.fn(() => mockApiClient) }));
jest.mock('../../../services/system', () => ({ SystemService: jest.fn(() => mockSystemService) }));
jest.mock('../../../services/locale/locale.controller', () => ({ LocaleController: mockLocaleController }));

import { IrRateParityAlert } from '../ir-rate-parity-alert';
import { IrRateParityAlertFilters } from '../ir-rate-parity-alert-filters/ir-rate-parity-alert-filters';
import { IrRateParityAlertTable } from '../ir-rate-parity-alert-table/ir-rate-parity-alert-table';
import { IrRateParityDrawer } from '../../ir-rate-parity-drawer/ir-rate-parity-drawer';
import { aegeanHorizon, cedarCrest, mediterraneanCoral, sampleAlert, theoSunsetBay } from './fixtures';
import { freezeToday } from './fixed-clock';

/** Spec-test double for `ir-drawer`: same public props and `drawerHide` event, without wa-drawer internals mock-doc can't run. */
@Component({ tag: 'ir-drawer', shadow: false })
class IrDrawerStub {
  @Prop() open: boolean;
  @Prop() label: string;
  @Event() drawerHide: EventEmitter<{ source: Element }>;

  render() {
    return <slot></slot>;
  }
}

/** `storedUser` is the raw `UserInfo_b` login leaves in local storage; null when nobody signed in. */
async function render(storedUser: string | null = null) {
  const page = await newSpecPage({
    components: [IrRateParityAlert, IrRateParityAlertFilters, IrRateParityAlertTable, IrRateParityDrawer, IrDrawerStub],
    html: '',
  });
  // newSpecPage resets the window, storage included, so the user is stored before the component mounts, not before the page.
  if (storedUser !== null) {
    page.win.localStorage.setItem('UserInfo_b', storedUser);
  }
  await page.setContent('<ir-rate-parity-alert ticket="t0k3n"></ir-rate-parity-alert>');
  await page.waitForChanges();
  return page;
}

const propertyNames = (page: SpecPage) => Array.from(page.root.querySelectorAll('[data-testid="rate-parity-property"]')).map(el => el.textContent.trim());

beforeEach(() => {
  jest.clearAllMocks();
  // Deliberately out of order: the page must apply Country A→Z, then % higher (biggest first).
  mockSystemService.getExposedOtaRateParityAlert.mockResolvedValue({ ...sampleAlert, items: [cedarCrest, theoSunsetBay, aegeanHorizon, mediterraneanCoral] });
});

describe('ir-rate-parity-alert', () => {
  it('loads the alert with the ticket and lists properties by country A→Z, then biggest gap first, without summary metric cards', async () => {
    const page = await render();

    expect(mockApiClient.setApiClient).toHaveBeenCalledWith('t0k3n');
    expect(mockSystemService.getExposedOtaRateParityAlert).toHaveBeenCalledTimes(1);
    expect(propertyNames(page)).toEqual(['Mediterranean Coral Suites', 'Theo Sunset Bay Hotel', 'Aegean Horizon Resort', 'Cedar Crest Hotel']);

    expect(page.root.querySelector('ir-metric-card')).toBeNull();
  });

  it("requests today's run", async () => {
    await render();

    expect(mockSystemService.getExposedOtaRateParityAlert).toHaveBeenCalledWith({ run_date: moment().format('YYYY-MM-DD') });
  });

  it('shows fresh data from the API each time it loads, never an earlier response', async () => {
    const page = await render();
    expect(propertyNames(page)).toHaveLength(4);

    mockSystemService.getExposedOtaRateParityAlert.mockResolvedValue({ ...sampleAlert, items: [cedarCrest] });
    page.root.setAttribute('ticket', 'an0th3r');
    await page.waitForChanges();

    expect(propertyNames(page)).toEqual(['Cedar Crest Hotel']);
  });

  it('shows the loading screen while the request is pending, then the table', async () => {
    let resolveAlert: (alert: typeof sampleAlert) => void;
    mockSystemService.getExposedOtaRateParityAlert.mockReturnValue(new Promise(resolve => (resolveAlert = resolve)));
    const page = await render();

    expect(page.root.querySelector('ir-loading-screen')).not.toBeNull();
    expect(page.root.querySelector('ir-rate-parity-alert-table')).toBeNull();

    resolveAlert(sampleAlert);
    await new Promise(resolve => setTimeout(resolve));
    await page.waitForChanges();

    expect(page.root.querySelector('ir-loading-screen')).toBeNull();
    expect(propertyNames(page)).toHaveLength(4);
  });

  it('filters by country and property search only once Search is pressed, and searching with cleared filters shows everything again', async () => {
    const page = await render();
    const fire = (testId: string, type: string, detail?: unknown) =>
      page.root.querySelector(`[data-testid="${testId}"]`).dispatchEvent(new (page.win as any).CustomEvent(type, { detail, bubbles: true }));
    const search = async () => {
      fire('rate-parity-filters', 'submit');
      await page.waitForChanges();
    };
    const country = page.root.querySelector('[data-testid="rate-parity-country"]') as HTMLElement & { value: string };

    // mock-doc stores a lowercase `onchange` as a property and dispatchEvent never reaches it (see ir-reallocation-form.spec).
    country.value = 'Cyprus';
    country.onchange({ target: country } as unknown as Event);
    await page.waitForChanges();
    expect(propertyNames(page)).toHaveLength(4);

    await search();
    expect(propertyNames(page)).toEqual(['Mediterranean Coral Suites', 'Theo Sunset Bay Hotel']);

    fire('rate-parity-search', 'text-change', 'theo');
    await page.waitForChanges();
    expect(propertyNames(page)).toHaveLength(2);

    await search();
    expect(propertyNames(page)).toEqual(['Theo Sunset Bay Hotel']);

    fire('rate-parity-search', 'text-change', '');
    fire('rate-parity-country', 'wa-clear');
    await search();
    expect(propertyNames(page)).toHaveLength(4);
  });

  it('suggests the properties of the chosen country, and filters as soon as one is picked or the search is cleared', async () => {
    const page = await render();
    const autocomplete = page.root.querySelector('[data-testid="rate-parity-search"]');
    const suggestions = () => Array.from(autocomplete.querySelectorAll('ir-autocomplete-option')).map(el => el.getAttribute('label'));
    expect(suggestions()).toEqual(['Aegean Horizon Resort', 'Cedar Crest Hotel', 'Mediterranean Coral Suites', 'Theo Sunset Bay Hotel']);

    const country = page.root.querySelector('[data-testid="rate-parity-country"]') as HTMLElement & { value: string };
    country.value = 'Cyprus';
    country.onchange({ target: country } as unknown as Event);
    await page.waitForChanges();
    expect(suggestions()).toEqual(['Mediterranean Coral Suites', 'Theo Sunset Bay Hotel']);

    expect(autocomplete.querySelector('[role="status"]')).toBeNull();
    autocomplete.dispatchEvent(new (page.win as any).CustomEvent('text-change', { detail: 'zzzz', bubbles: true }));
    await page.waitForChanges();
    expect(autocomplete.querySelector('[role="status"]').textContent.trim()).toBe('No results found');

    autocomplete.dispatchEvent(new (page.win as any).CustomEvent('combobox-change', { detail: 'Theo Sunset Bay Hotel', bubbles: true }));
    await page.waitForChanges();
    expect(propertyNames(page)).toEqual(['Theo Sunset Bay Hotel']);

    autocomplete.dispatchEvent(new (page.win as any).CustomEvent('text-change', { detail: '', bubbles: true }));
    await page.waitForChanges();
    expect(propertyNames(page)).toEqual(['Mediterranean Coral Suites', 'Theo Sunset Bay Hotel']);
  });

  it('counts only the properties that match the filters in the Property header', async () => {
    const page = await render();
    const header = () => page.root.querySelector('th').textContent.trim();
    expect(header()).toBe('Property (4)');

    page.root
      .querySelector('[data-testid="rate-parity-search"]')
      .dispatchEvent(new (page.win as any).CustomEvent('combobox-change', { detail: 'Theo Sunset Bay Hotel', bubbles: true }));
    await page.waitForChanges();

    expect(header()).toBe('Property (1)');
  });

  describe('tabs', () => {
    const tabs = (page: SpecPage) => Array.from(page.root.querySelectorAll('wa-tab')).map(tab => tab.textContent.trim());
    const panel = (page: SpecPage, name: string) => page.root.querySelector(`wa-tab-panel[name="${name}"]`);

    it('gives a Super Admin the table with its filters in the first tab, and a chart of every property in the second', async () => {
      const page = await render('{"USER_TYPE_CODE":"1"}');
      const chartItems = () => (panel(page, 'chart').querySelector('ir-rate-parity-alert-chart') as unknown as { items: unknown[] }).items;

      expect(tabs(page)).toEqual(['Table', 'Chart']);
      expect(page.root.querySelector('wa-tab-group').getAttribute('active')).toBe('table');
      expect(panel(page, 'table').querySelectorAll('[data-testid="rate-parity-row"]')).toHaveLength(4);
      expect(chartItems()).toHaveLength(4);
      expect(panel(page, 'table').querySelector('ir-rate-parity-alert-filters')).not.toBeNull();
      expect(panel(page, 'chart').querySelector('ir-rate-parity-alert-filters')).toBeNull();

      page.root
        .querySelector('[data-testid="rate-parity-search"]')
        .dispatchEvent(new (page.win as any).CustomEvent('combobox-change', { detail: 'Theo Sunset Bay Hotel', bubbles: true }));
      await page.waitForChanges();

      expect(panel(page, 'table').querySelectorAll('[data-testid="rate-parity-row"]')).toHaveLength(1);
      expect(chartItems()).toHaveLength(4);
    });

    it('keeps the chart tab selected once it is opened', async () => {
      const page = await render('{"USER_TYPE_CODE":"1"}');

      page.root.querySelector('wa-tab-group').dispatchEvent(new (page.win as any).CustomEvent('wa-tab-show', { detail: { name: 'chart' }, bubbles: true }));
      await page.waitForChanges();

      expect(page.root.querySelector('wa-tab-group').getAttribute('active')).toBe('chart');
    });

    it('recognizes a Super Admin whose type is stored as a number', async () => {
      const page = await render('{"USER_TYPE_CODE":1}');

      expect(tabs(page)).toEqual(['Table', 'Chart']);
    });

    it.each([
      ['an MPO', '{"USER_TYPE_CODE":"4"}'],
      ['a user without a type', '{}'],
      ['a visitor with no stored user', null],
      ['a visitor whose stored user is unreadable', '{not json'],
      ['a visitor whose stored user is null', 'null'],
    ])('gives %s only the table, without tabs', async (_label, stored) => {
      const page = await render(stored);

      expect(tabs(page)).toEqual([]);
      expect(page.root.querySelector('ir-rate-parity-alert-chart')).toBeNull();
      expect(page.root.querySelectorAll('[data-testid="rate-parity-google-hotels"]')).toHaveLength(4);
    });
  });

  it('opens the details drawer for the clicked property and closes it when dismissed', async () => {
    const page = await render();
    const drawer = () => page.root.querySelector('ir-drawer') as HTMLElement & { open: boolean; label: string };
    expect(drawer().open).toBeFalsy();

    const aegeanRow = Array.from(page.root.querySelectorAll('[data-testid="rate-parity-row"]'))[2];
    aegeanRow.querySelector('[data-testid="rate-parity-view-more"]').dispatchEvent(new (page.win as any).CustomEvent('clickHandler', { bubbles: true }));
    await page.waitForChanges();

    expect(drawer().open).toBe(true);
    expect(drawer().label).toBe('Aegean Horizon Resort');
    expect(drawer().querySelector('[data-testid="rate-parity-gap"]').textContent.trim()).toBe('Your direct rate is 10.5% higher');

    drawer().dispatchEvent(new (page.win as any).CustomEvent('drawerHide', { detail: { source: drawer() }, bubbles: true }));
    await page.waitForChanges();

    expect(drawer().open).toBeFalsy();
  });
  describe('check dates', () => {
    let restoreToday: () => void;
    // Tuesday 15 Dec 2026, the day after the sample run (Monday 14 Dec, 08:26 UTC).
    beforeEach(() => (restoreToday = freezeToday(new Date(2026, 11, 15, 10, 0))));
    afterEach(() => restoreToday());

    it('says under the page title when the rates were checked and when they are checked next', async () => {
      const page = await render();
      const irPage = page.root.querySelector('ir-page') as any;

      expect(irPage.description ?? irPage.getAttribute('description')).toBe('Rates checked on Monday, 14 December. Next check on Thursday, 17 December.');
    });

    it('repeats the dates in the details drawer of the clicked property', async () => {
      const page = await render();

      const aegeanRow = Array.from(page.root.querySelectorAll('[data-testid="rate-parity-row"]'))[2];
      aegeanRow.querySelector('[data-testid="rate-parity-view-more"]').dispatchEvent(new (page.win as any).CustomEvent('clickHandler', { bubbles: true }));
      await page.waitForChanges();

      const drawer = page.root.querySelector('ir-drawer');
      expect(drawer.querySelector('[data-testid="rate-parity-check-dates"]').textContent.trim()).toBe('Rates checked on Monday, 14 December. Next check on Thursday, 17 December.');
    });
  });
});
