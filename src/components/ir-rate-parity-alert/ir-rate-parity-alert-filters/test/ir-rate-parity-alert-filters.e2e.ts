import { newE2EPage } from '@stencil/core/testing';

describe('ir-rate-parity-alert-filters', () => {
  it('renders', async () => {
    const page = await newE2EPage();
    await page.setContent('<ir-rate-parity-alert-filters></ir-rate-parity-alert-filters>');

    const element = await page.find('ir-rate-parity-alert-filters');
    expect(element).toHaveClass('hydrated');
  });
});
