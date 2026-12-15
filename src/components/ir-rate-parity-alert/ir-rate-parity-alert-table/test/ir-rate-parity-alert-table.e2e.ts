import { newE2EPage } from '@stencil/core/testing';

describe('ir-rate-parity-alert-table', () => {
  it('renders', async () => {
    const page = await newE2EPage();
    await page.setContent('<ir-rate-parity-alert-table></ir-rate-parity-alert-table>');

    const element = await page.find('ir-rate-parity-alert-table');
    expect(element).toHaveClass('hydrated');
  });
});
