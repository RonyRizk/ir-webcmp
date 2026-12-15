import { newE2EPage } from '@stencil/core/testing';

describe('ir-rate-parity-drawer', () => {
  it('renders', async () => {
    const page = await newE2EPage();
    await page.setContent('<ir-rate-parity-drawer></ir-rate-parity-drawer>');

    const element = await page.find('ir-rate-parity-drawer');
    expect(element).toHaveClass('hydrated');
  });
});
