import { newSpecPage, type SpecPage } from '@stencil/core/testing';

// Services reach axios (ESM), which this jest setup can't parse, so the HTTP boundary is replaced at the service module.
const mockApiClient = { setBaseUrl: jest.fn(), setApiClient: jest.fn() };
const mockSystemService = { getExposedOtaRateParityAlert: jest.fn() };
const mockLocaleController = { language: 'en', load: jest.fn(() => Promise.resolve()), subscribe: jest.fn(() => () => {}) };

jest.mock('axios', () => require('../../ir-interceptor/test/fake-axios'));
jest.mock('../../../models/ApiClient', () => ({ __esModule: true, default: jest.fn(() => mockApiClient) }));
jest.mock('../../../services/system', () => ({ SystemService: jest.fn(() => mockSystemService) }));
jest.mock('../../../services/locale/locale.controller', () => ({ LocaleController: mockLocaleController }));

import { IrRateParityBanner } from '../ir-rate-parity-banner';
import { IrInterceptor } from '../../ir-interceptor/ir-interceptor';
import { IrToast } from '../../ui/ir-toast/ir-toast';
import { nextRateParityRun } from '../../ir-rate-parity-alert/utils';
import { freezeToday } from '../../ir-rate-parity-alert/test/fixed-clock';
import { dismissRateParityAlertUntilNextRun } from '../rate-parity-dismissal';
import { installCookieJar } from './cookie-jar';
import { mediterraneanCoral, sampleAlert, theoSunsetBay } from '../../ir-rate-parity-alert/test/fixtures';

async function flush(page: SpecPage) {
  for (let i = 0; i < 5; i++) {
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  await page.waitForChanges();
}

function deferred<T = void>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function throwError(name: string): never {
  throw new Error(name);
}

/** Disconnects what is on the page, as a browser does; a new spec page only forgets it, and it would still count as mounted. */
function leavePage() {
  Array.from(document.body.children).forEach(el => el.remove());
}

/** Leaves the page for another one with the banner on it, in the same tab: session storage stays, unlike with a new spec page. */
async function visitAgain(page: SpecPage, propertyid: number = theoSunsetBay.ac_id, attrs: Record<string, string> = {}) {
  page.body.innerHTML = '';
  const el = page.doc.createElement('ir-rate-parity-banner') as HTMLIrRateParityBannerElement;
  el.setAttribute('ticket', 'ticket');
  el.setAttribute('propertyid', String(propertyid));
  Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
  page.body.appendChild(el);
  await flush(page);
  // A spec page keeps pointing at the first banner it found, which is gone.
  return Object.create(page, { root: { value: el } }) as SpecPage;
}

/** Pass `null` to leave an attribute out. */
async function mount(attrs: Record<string, string | number | null> = {}) {
  const attrString = Object.entries({ ticket: 'ticket', propertyid: theoSunsetBay.ac_id, ...attrs })
    .filter(([, value]) => value !== null)
    .map(([name, value]) => `${name}="${value}"`)
    .join(' ');
  leavePage();
  const page = await newSpecPage({ components: [IrRateParityBanner], html: `<ir-rate-parity-banner ${attrString}></ir-rate-parity-banner>` });
  await flush(page);
  return page;
}

const $ = (page: SpecPage, selector: string) => page.root.shadowRoot.querySelector(selector) as any;
const banner = (page: SpecPage) => $(page, '[data-testid="rate-parity-banner"]');

const drawer = (page: SpecPage) => $(page, 'ir-rate-parity-drawer');
const isOpen = (el: any) => !!el?.hasAttribute('open');
/** Child components aren't registered here, so primitive props land as attributes and objects as properties. */
const prop = (el: any, name: string) => (name in el ? el[name] : el.getAttribute(name));

/** A native click, as a pointer or a focused button's Enter makes it; it bubbles up to the alert around the target. */
function click(target: any) {
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
}

function emit(target: any, type: string, detail?: unknown) {
  target.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

/** Nothing a person could see: no alert, spinner, skeleton or error. */
const isBlank = (page: SpecPage) => !page.root.shadowRoot.textContent.trim() && !$(page, 'wa-callout, wa-spinner, wa-skeleton, ir-loading-screen');
const run = (...items: (typeof theoSunsetBay)[]) => ({ ...sampleAlert, items });

describe('ir-rate-parity-banner', () => {
  let consoleError: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockSystemService.getExposedOtaRateParityAlert.mockReset().mockResolvedValue({ ...sampleAlert, items: [mediterraneanCoral, theoSunsetBay] });
  });

  it("warns the hotel, from the latest run, when the property's direct rate is undercut", async () => {
    const page = await mount();

    expect(mockSystemService.getExposedOtaRateParityAlert).toHaveBeenCalledWith({ specific_property_id: theoSunsetBay.ac_id });
    expect(banner(page).querySelector('[part="title"]').textContent.replace(/\s+/g, ' ').trim()).toBe('Your direct rate is 2.3% higher than Expedia.com!');
  });

  afterEach(() => {
    leavePage();
    consoleError.mockRestore();
  });

  describe('loading', () => {
    it('shows nothing until the run has loaded', async () => {
      const alert = deferred<typeof sampleAlert>();
      mockSystemService.getExposedOtaRateParityAlert.mockReturnValue(alert.promise);
      const page = await mount();
      expect(isBlank(page)).toBe(true);

      alert.resolve(run(theoSunsetBay));
      await flush(page);
      expect(banner(page)).not.toBeNull();
    });

    it('shows nothing for a property the latest run does not list', async () => {
      const page = await mount({ propertyid: 1 });

      expect(isBlank(page)).toBe(true);
    });

    it('shows nothing when the run fails to load', async () => {
      mockSystemService.getExposedOtaRateParityAlert.mockRejectedValue(new Error('boom'));
      const page = await mount();

      expect(isBlank(page)).toBe(true);
    });

    it('waits for the ticket and the property, whichever comes last', async () => {
      const page = await mount({ ticket: null, propertyid: null, baseurl: 'https://api.test' });
      expect(mockApiClient.setBaseUrl).toHaveBeenCalledWith('https://api.test');

      (page.root as any).ticket = 'ticket';
      await flush(page);
      expect(mockSystemService.getExposedOtaRateParityAlert).not.toHaveBeenCalled();

      (page.root as any).propertyid = theoSunsetBay.ac_id;
      await flush(page);
      expect(mockApiClient.setApiClient).toHaveBeenLastCalledWith('ticket');
      expect(banner(page)).not.toBeNull();
    });

    it("never shows the previous property's alert once the property changes, even if its run lands late", async () => {
      const previous = deferred<typeof sampleAlert>();
      mockSystemService.getExposedOtaRateParityAlert.mockReturnValueOnce(previous.promise).mockResolvedValueOnce(run());
      const page = await mount();

      (page.root as any).propertyid = 1;
      await flush(page);
      previous.resolve(run(theoSunsetBay));
      await flush(page);

      expect(isBlank(page)).toBe(true);
    });

    it('still warns the hotel when the strings fail to load', async () => {
      mockLocaleController.load.mockRejectedValueOnce(new Error('boom'));
      const page = await mount();

      expect(banner(page)).not.toBeNull();
    });

    it('loads its own strings, in the language it is given', async () => {
      await mount({ language: 'fr' });

      expect(mockLocaleController.load).toHaveBeenCalledWith(expect.objectContaining({ language: 'fr' }));
    });
  });

  describe('visiting again in the same tab', () => {
    const { getExposedOtaRateParityAlert } = mockSystemService;
    let restoreToday: () => void;

    function setToday(today: Date) {
      restoreToday();
      restoreToday = freezeToday(today);
    }

    // Tuesday 15 Dec 2026, the day after the sample run; the next one is Thursday 17 Dec.
    beforeEach(() => (restoreToday = freezeToday(new Date(2026, 11, 15, 10, 0))));
    afterEach(() => restoreToday());

    it('warns the hotel again without asking the server again', async () => {
      const firstVisit = await mount();
      expect(getExposedOtaRateParityAlert).toHaveBeenCalledTimes(1);

      const page = await visitAgain(firstVisit);

      expect(banner(page).textContent).toContain('2.3% higher than Expedia.com');
      expect(prop(drawer(page), 'checkedAt')).toBe(sampleAlert.run_datetime_utc);
      expect(getExposedOtaRateParityAlert).toHaveBeenCalledTimes(1);
    });

    it("asks again once the next Thursday run starts, and shows that run's rates", async () => {
      const firstVisit = await mount();
      getExposedOtaRateParityAlert.mockResolvedValue({ ...run({ ...theoSunsetBay, pct_higher: 7.5 }), run_date: '2026-12-17', run_datetime_utc: '2026-12-17 08:26:29' });

      setToday(new Date(2026, 11, 16, 23, 59));
      const wednesday = await visitAgain(firstVisit);
      expect(banner(wednesday).textContent).toContain('2.3%');

      setToday(new Date(2026, 11, 17, 0, 0));
      const thursday = await visitAgain(firstVisit);
      expect(banner(thursday).textContent).toContain('7.5%');
    });

    it('keeps asking on a Thursday until the new run lands, rather than keeping the old one for another week', async () => {
      setToday(new Date(2026, 11, 17, 7, 0));
      const firstVisit = await mount();
      getExposedOtaRateParityAlert.mockResolvedValue({ ...run({ ...theoSunsetBay, pct_higher: 7.5 }), run_date: '2026-12-17', run_datetime_utc: '2026-12-17 08:26:29' });

      expect(banner(await visitAgain(firstVisit)).textContent).toContain('7.5%');
    });

    it('asks again 5 days after the rates were stored, even before the next Thursday run', async () => {
      // Stored on Friday 18 Dec; the next run is Thursday 24 Dec.
      getExposedOtaRateParityAlert.mockResolvedValue({ ...run(theoSunsetBay), run_date: '2026-12-17' });
      setToday(new Date(2026, 11, 18, 10, 0));
      const firstVisit = await mount();
      getExposedOtaRateParityAlert.mockResolvedValue({ ...run({ ...theoSunsetBay, pct_higher: 7.5 }), run_date: '2026-12-17' });

      setToday(new Date(2026, 11, 23, 9, 59));
      expect(banner(await visitAgain(firstVisit)).textContent).toContain('2.3%');

      setToday(new Date(2026, 11, 23, 10, 0));
      expect(banner(await visitAgain(firstVisit)).textContent).toContain('7.5%');
    });

    it('asks again after the number of days the page sets', async () => {
      // Stored on Friday 18 Dec; the next run is Thursday 24 Dec.
      getExposedOtaRateParityAlert.mockResolvedValue({ ...run(theoSunsetBay), run_date: '2026-12-17' });
      setToday(new Date(2026, 11, 18, 10, 0));
      const firstVisit = await mount();
      getExposedOtaRateParityAlert.mockResolvedValue({ ...run({ ...theoSunsetBay, pct_higher: 7.5 }), run_date: '2026-12-17' });

      setToday(new Date(2026, 11, 20, 9, 59));
      expect(banner(await visitAgain(firstVisit, theoSunsetBay.ac_id, { 'cache-days': '2' })).textContent).toContain('2.3%');

      setToday(new Date(2026, 11, 20, 10, 0));
      expect(banner(await visitAgain(firstVisit, theoSunsetBay.ac_id, { 'cache-days': '2' })).textContent).toContain('7.5%');
    });

    it.each([
      ['is full', { setItem: () => throwError('QuotaExceededError') }],
      ['is blocked', { getItem: () => throwError('SecurityError'), setItem: () => throwError('SecurityError') }],
      ['holds something unreadable', { getItem: () => '{"item":' }],
    ])('still warns the hotel when session storage %s', async (_, broken) => {
      const firstVisit = await mount();
      Object.assign(window.sessionStorage, broken);

      expect(banner(await visitAgain(firstVisit, mediterraneanCoral.ac_id))?.textContent).toContain('9.8% higher than Agoda');
    });

    it('shows each property its own rates', async () => {
      const firstVisit = await mount();

      expect(banner(await visitAgain(firstVisit, mediterraneanCoral.ac_id)).textContent).toContain('9.8% higher than Agoda');
      expect(banner(await visitAgain(firstVisit)).textContent).toContain('2.3% higher than Expedia.com');
    });

    it('remembers that the run does not list the property', async () => {
      getExposedOtaRateParityAlert.mockResolvedValue(run());
      const firstVisit = await mount();

      expect(isBlank(await visitAgain(firstVisit))).toBe(true);
      expect(getExposedOtaRateParityAlert).toHaveBeenCalledTimes(1);
    });

    it('asks again after a run that failed to load', async () => {
      getExposedOtaRateParityAlert.mockRejectedValueOnce(new Error('boom'));
      const firstVisit = await mount();

      expect(banner(await visitAgain(firstVisit))).not.toBeNull();
    });
  });

  describe('calls to the server', () => {
    const { getExposedOtaRateParityAlert } = mockSystemService;

    it('asks once, with its interceptor in place, when the ticket arrives while the banner is still starting', async () => {
      // The banner sets the base URL as it starts, before it has rendered.
      mockApiClient.setBaseUrl.mockImplementationOnce(() => (document.querySelector('ir-rate-parity-banner').ticket = 'ticket'));
      const interceptors: number[] = [];
      getExposedOtaRateParityAlert.mockImplementation(async () => {
        interceptors.push(document.querySelector('ir-rate-parity-banner').shadowRoot?.querySelectorAll('ir-interceptor').length ?? 0);
        return run(theoSunsetBay);
      });
      const page = await mount({ ticket: null, baseurl: 'https://api.test' });

      expect(banner(page)).not.toBeNull();
      expect(interceptors).toEqual([1]);
    });

    it('asks once for a banner that comes while another one is still waiting for the same rates', async () => {
      const alert = deferred<typeof sampleAlert>();
      getExposedOtaRateParityAlert.mockReturnValue(alert.promise);
      const page = await visitAgain(await mount());

      alert.resolve(run(theoSunsetBay));
      await flush(page);

      expect(banner(page)).not.toBeNull();
      expect(getExposedOtaRateParityAlert).toHaveBeenCalledTimes(1);
    });

    it('asks again with a new ticket when the one it is waiting on is refused', async () => {
      const refused = deferred<typeof sampleAlert>();
      getExposedOtaRateParityAlert.mockReturnValueOnce(refused.promise);
      const page = await mount();

      (page.root as any).ticket = 'new-ticket';
      refused.reject(new Error('Unauthorized'));
      await flush(page);

      expect(banner(page)).not.toBeNull();
    });

    it('asks for nothing while the alert is hidden until the next check', async () => {
      const jar = installCookieJar(new Date());
      try {
        dismissRateParityAlertUntilNextRun(theoSunsetBay.ac_id);
        await mount();

        expect(getExposedOtaRateParityAlert).not.toHaveBeenCalled();
        expect(mockLocaleController.load).not.toHaveBeenCalled();
      } finally {
        jar.restore();
      }
    });

    it('asks for no strings when it already knows there is nothing to show', async () => {
      // The day after the sample run, so its rates are still the latest.
      const restoreToday = freezeToday(new Date(2026, 11, 15, 10, 0));
      try {
        getExposedOtaRateParityAlert.mockResolvedValue(run());
        const firstVisit = await mount();
        mockLocaleController.load.mockClear();

        expect(isBlank(await visitAgain(firstVisit))).toBe(true);
        expect(mockLocaleController.load).not.toHaveBeenCalled();
      } finally {
        restoreToday();
      }
    });

    it('does not ask for the rates again on a language switch, even when they could not be stored', async () => {
      const page = await mount();
      Object.assign(window.sessionStorage, { getItem: () => null });

      mockLocaleController.subscribe.mock.calls.forEach(([languageChanged]: any) => languageChanged('fr'));
      (page.root as any).language = 'fr';
      await flush(page);

      expect(mockLocaleController.load).toHaveBeenLastCalledWith(expect.objectContaining({ language: 'fr', force: true }));
      expect(getExposedOtaRateParityAlert).toHaveBeenCalledTimes(1);
    });
  });

  describe('styling from outside', () => {
    it('ends the sentence with the arrow, and names the arrow and the X as parts', async () => {
      const page = await mount();

      expect(banner(page).querySelector('[part="title"] [data-testid="rate-parity-banner-open"] wa-icon').getAttribute('part')).toBe('arrow');
      expect($(page, '[data-testid="rate-parity-banner-dismiss"] wa-icon').getAttribute('part')).toBe('dismiss-icon');
    });

    it('is small unless given a size, which its buttons follow', async () => {
      const page = await mount();
      const sizes = () =>
        [banner(page), $(page, '[data-testid="rate-parity-banner-open"]'), $(page, '[data-testid="rate-parity-banner-dismiss"]')].map(
          el => prop(el, 'size') ?? el.getAttribute('size'),
        );
      expect(sizes()).toEqual(['s', 's', 's']);

      page.body.querySelector('ir-rate-parity-banner').size = 'l';
      await flush(page);

      expect(sizes()).toEqual(['l', 'l', 'l']);
    });
  });

  describe('details', () => {
    it('opens them from a click anywhere on the alert', async () => {
      const page = await mount();
      expect(isOpen(drawer(page))).toBe(false);

      click(banner(page).querySelector('[part="title"]'));
      await flush(page);

      expect(isOpen(drawer(page))).toBe(true);
    });

    it('opens them from the arrow, which is named for screen readers, and closes them again without hiding the alert', async () => {
      const page = await mount();
      const open = $(page, '[data-testid="rate-parity-banner-open"]');
      expect(open.textContent.trim()).toBe('');
      expect(open.querySelector('wa-icon').getAttribute('label')).toBe('View details');

      emit(open, 'clickHandler');
      await flush(page);

      expect(isOpen(drawer(page))).toBe(true);
      expect(prop(drawer(page), 'item')).toEqual(theoSunsetBay);
      // The drawer writes when the rates were checked and when they are checked next.
      expect(prop(drawer(page), 'checkedAt')).toBe(sampleAlert.run_datetime_utc);

      emit(drawer(page), 'rateParityDrawerClosed', { source: drawer(page) });
      await flush(page);

      expect(isOpen(drawer(page))).toBe(false);
      expect(banner(page)).not.toBeNull();
    });
  });

  describe('hiding', () => {
    const dialog = (page: SpecPage) => $(page, '[data-testid="rate-parity-dismiss-dialog"]');
    let jar: ReturnType<typeof installCookieJar>;

    beforeEach(() => {
      jar = installCookieJar(new Date());
    });
    afterEach(() => jar.restore());

    async function askToHide(page: SpecPage) {
      const dismiss = $(page, '[data-testid="rate-parity-banner-dismiss"]');
      // The native click reaches the alert too; it mustn't open the details as well.
      click(dismiss);
      emit(dismiss, 'clickHandler');
      await flush(page);
    }

    async function choose(page: SpecPage, testId: string) {
      emit($(page, `[data-testid="${testId}"]`), 'clickHandler');
      await flush(page);
    }

    it('asks how long to hide the alert, and keeps it if the hotel backs out', async () => {
      const page = await mount();
      expect(isOpen(dialog(page))).toBe(false);

      await askToHide(page);

      expect(isOpen(dialog(page))).toBe(true);
      expect(isOpen(drawer(page))).toBe(false);

      emit(dialog(page), 'irDialogHide', { source: dialog(page) });
      await flush(page);

      expect(isOpen(dialog(page))).toBe(false);
      expect(banner(page)).not.toBeNull();
    });

    it('offers to hide it until the date of the next check', async () => {
      // Tuesday 15 Dec 2026: the next check is Thursday 17 Dec.
      const restoreToday = freezeToday(new Date(2026, 11, 15, 10, 0));
      try {
        const page = await mount();
        await askToHide(page);

        expect(prop(dialog(page), 'label')).toBe('Hide direct rate alert?');
        expect(dialog(page).querySelector('p').textContent.trim()).toBe(
          'Hide the alert until Thursday, 17 December, when rates are checked again, or just until you reload the page.',
        );
      } finally {
        restoreToday();
      }
    });

    it('hides the alert for now only: it is back on the next visit', async () => {
      const page = await mount();

      await askToHide(page);
      await choose(page, 'rate-parity-hide-now');

      expect(banner(page)).toBeNull();
      expect(isOpen(dialog(page))).toBe(false);
      expect(banner(await mount())).not.toBeNull();
    });

    it('hides the alert on every visit until the next Thursday run, for this property only', async () => {
      const page = await mount();

      await askToHide(page);
      await choose(page, 'rate-parity-hide-until-next-run');

      expect(banner(page)).toBeNull();
      expect(banner(await mount())).toBeNull();
      expect(banner(await mount({ propertyid: mediterraneanCoral.ac_id }))).not.toBeNull();

      // The next run starts at local midnight on Thursday.
      jar.setNow(nextRateParityRun(new Date()));
      expect(banner(await mount())).not.toBeNull();
    });

    it('hiding one property for now does not hide the next one', async () => {
      const page = await mount();
      await askToHide(page);
      await choose(page, 'rate-parity-hide-now');

      (page.root as any).propertyid = mediterraneanCoral.ac_id;
      await flush(page);

      expect(banner(page)).not.toBeNull();
    });
  });

  it('tells its host when the alert appears and when it goes away, so the host can make room for it', async () => {
    const alert = deferred<typeof sampleAlert>();
    mockSystemService.getExposedOtaRateParityAlert.mockReturnValue(alert.promise);
    const page = await mount();
    const announced: boolean[] = [];
    page.root.addEventListener('rateParityBannerVisibilityChange', (e: CustomEvent<boolean>) => announced.push(e.detail));

    alert.resolve(run(theoSunsetBay));
    await flush(page);
    expect(announced).toEqual([true]);

    emit($(page, '[data-testid="rate-parity-hide-now"]'), 'clickHandler');
    await flush(page);
    expect(announced).toEqual([true, false]);
  });

  describe('toast and interceptor', () => {
    async function open(html: string) {
      const page = await newSpecPage({ components: [IrRateParityBanner, IrToast, IrInterceptor], html });
      await flush(page);
      return page;
    }
    /** Every toast or interceptor on the page, inside a banner or not. */
    const count = (page: SpecPage, tag: string) =>
      page.body.querySelectorAll(tag).length +
      Array.from(page.body.querySelectorAll('ir-rate-parity-banner')).reduce((sum, el) => sum + el.shadowRoot.querySelectorAll(tag).length, 0);
    const BANNER = `<ir-rate-parity-banner ticket="ticket" propertyid="${theoSunsetBay.ac_id}"></ir-rate-parity-banner>`;

    it('brings its own when the page has none, before its first request', async () => {
      const present: number[] = [];
      mockSystemService.getExposedOtaRateParityAlert.mockImplementation(async () => {
        present.push(document.querySelector('ir-rate-parity-banner').shadowRoot.querySelectorAll('ir-toast, ir-interceptor').length);
        return run();
      });
      const page = await open(BANNER);

      expect(count(page, 'ir-toast')).toBe(1);
      expect(count(page, 'ir-interceptor')).toBe(1);
      expect(present).toEqual([2]);
    });

    it('adds none when another component already mounted them', async () => {
      const page = await open(`<ir-toast></ir-toast><ir-interceptor></ir-interceptor>${BANNER}`);

      expect(count(page, 'ir-toast')).toBe(1);
      expect(count(page, 'ir-interceptor')).toBe(1);
      expect(page.body.querySelector('ir-rate-parity-banner').shadowRoot.querySelector('ir-toast, ir-interceptor')).toBeNull();
    });

    it('adds only the one that is missing', async () => {
      const page = await open(`<ir-toast></ir-toast>${BANNER}`);

      expect(count(page, 'ir-toast')).toBe(1);
      expect(count(page, 'ir-interceptor')).toBe(1);
    });

    it('gives its own up when another component mounts them later, and takes over again when that one leaves', async () => {
      const page = await open(BANNER);
      const own = () => page.body.querySelector('ir-rate-parity-banner').shadowRoot.querySelectorAll('ir-toast, ir-interceptor').length;
      const late = [page.doc.createElement('ir-toast'), page.doc.createElement('ir-interceptor')];

      late.forEach(el => page.body.appendChild(el));
      await flush(page);
      expect(own()).toBe(0);

      late.forEach(el => el.remove());
      await flush(page);
      expect(own()).toBe(2);
    });

    it('shares one of each between several banners, whichever of them stays', async () => {
      const page = await open(BANNER + BANNER);
      expect(count(page, 'ir-toast')).toBe(1);
      expect(count(page, 'ir-interceptor')).toBe(1);

      page.body.querySelector('ir-rate-parity-banner').remove();
      await flush(page);
      expect(count(page, 'ir-toast')).toBe(1);
      expect(count(page, 'ir-interceptor')).toBe(1);
    });
  });
});
