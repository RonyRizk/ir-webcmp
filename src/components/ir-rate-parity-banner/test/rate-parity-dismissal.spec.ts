import { dismissRateParityAlertUntilNextRun, isRateParityAlertDismissed } from '../rate-parity-dismissal';
import { installCookieJar } from './cookie-jar';

describe('rate parity alert dismissal', () => {
  // Monday 14 Dec 2026; the next run is Thursday 17 Dec.
  const MONDAY = new Date(2026, 11, 14, 15, 30);
  let jar: ReturnType<typeof installCookieJar>;

  beforeEach(() => (jar = installCookieJar(MONDAY)));
  afterEach(() => jar.restore());

  it('is not dismissed until the hotel dismisses it', () => {
    expect(isRateParityAlertDismissed(235)).toBe(false);
  });

  it('is dismissed only for the property it was dismissed on', () => {
    dismissRateParityAlertUntilNextRun(235, MONDAY);

    expect(isRateParityAlertDismissed(235)).toBe(true);
    expect(isRateParityAlertDismissed(412)).toBe(false);
  });

  it('comes back when the next Thursday run starts', () => {
    dismissRateParityAlertUntilNextRun(235, MONDAY);

    jar.setNow(new Date(2026, 11, 16, 23, 59));
    expect(isRateParityAlertDismissed(235)).toBe(true);

    jar.setNow(new Date(2026, 11, 17, 0, 0));
    expect(isRateParityAlertDismissed(235)).toBe(false);
  });
});
