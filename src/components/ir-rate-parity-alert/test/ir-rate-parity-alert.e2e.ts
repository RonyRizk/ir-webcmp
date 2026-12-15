import { newE2EPage } from '@stencil/core/testing';

describe('ir-rate-parity-alert', () => {
  it('renders', async () => {
    const page = await newE2EPage();
    await page.setContent('<ir-rate-parity-alert></ir-rate-parity-alert>');

    const element = await page.find('ir-rate-parity-alert');
    expect(element).toHaveClass('hydrated');
  });
});
