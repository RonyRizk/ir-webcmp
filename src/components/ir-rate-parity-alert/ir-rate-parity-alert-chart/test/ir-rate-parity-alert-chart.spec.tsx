import { newSpecPage } from '@stencil/core/testing';
import { h } from '@stencil/core';

// Chart.js needs a real canvas, so the spec reads the figures it is handed.
const mockChart = jest.fn((_canvas: unknown, _config: { data: { labels: string[]; datasets: { data: number[] }[] } }) => ({ destroy: jest.fn() }));
jest.mock('chart.js', () => ({ Chart: Object.assign(mockChart, { register: jest.fn() }), registerables: [] }));

import { IrRateParityAlertChart } from '../ir-rate-parity-alert-chart';
import type { RateParityAlertItem } from '@/services/system/types';
import { aegeanHorizon, cedarCrest, mediterraneanCoral, theoSunsetBay } from '../../test/fixtures';

async function render(items: RateParityAlertItem[]) {
  const page = await newSpecPage({
    components: [IrRateParityAlertChart],
    template: () => <ir-rate-parity-alert-chart items={items}></ir-rate-parity-alert-chart>,
  });
  const { labels, datasets } = mockChart.mock.calls[mockChart.mock.calls.length - 1][1].data;
  return { page, bars: labels.map((label, i) => [label, datasets[0].data[i]]), text: Array.from(page.root.querySelectorAll('li')).map(li => li.textContent.trim()) };
}

describe('ir-rate-parity-alert-chart', () => {
  beforeEach(() => mockChart.mockClear());

  it('plots each property by its difference %, biggest first, and lists the same figures for screen readers', async () => {
    const { bars, text } = await render([theoSunsetBay, cedarCrest, aegeanHorizon, mediterraneanCoral]);

    expect(bars).toEqual([
      ['Aegean Horizon Resort', 10.5],
      ['Mediterranean Coral Suites', 9.8],
      ['Cedar Crest Hotel', 8.7],
      ['Theo Sunset Bay Hotel', 2.3],
    ]);
    expect(text).toEqual(['Aegean Horizon Resort: +10.5%', 'Mediterranean Coral Suites: +9.8%', 'Cedar Crest Hotel: +8.7%', 'Theo Sunset Bay Hotel: +2.3%']);
  });

  it('leaves out properties in Saudi Arabia and Egypt', async () => {
    const { bars, text } = await render([{ ...aegeanHorizon, country: 'Saudi Arabia' }, { ...mediterraneanCoral, country: 'Egypt' }, cedarCrest]);

    expect(bars).toEqual([['Cedar Crest Hotel', 8.7]]);
    expect(text).toEqual(['Cedar Crest Hotel: +8.7%']);
  });

  it('keeps the 50 biggest differences and says how many properties there are in total', async () => {
    const items = Array.from({ length: 52 }, (_, i) => ({ ...cedarCrest, ac_id: i, pct_higher: i + 1 }));
    const { page, bars, text } = await render([...items, { ...cedarCrest, country: 'Egypt' }]);

    expect(bars).toHaveLength(50);
    expect(bars[0][1]).toBe(52);
    expect(bars[49][1]).toBe(3);
    expect(text).toHaveLength(50);
    expect(page.root.querySelector('[data-testid="rate-parity-chart-note"]').textContent.trim()).toBe('Top 50 of 52 properties');
  });

  it('shows no "top 50" note when every property fits', async () => {
    const { page } = await render([cedarCrest, theoSunsetBay]);

    expect(page.root.querySelector('[data-testid="rate-parity-chart-note"]')).toBeNull();
  });

  it('shows an empty state instead of an empty chart when no property matches', async () => {
    const page = await newSpecPage({ components: [IrRateParityAlertChart], template: () => <ir-rate-parity-alert-chart items={[]}></ir-rate-parity-alert-chart> });

    expect(page.root.querySelector('ir-empty-state')).not.toBeNull();
    expect(mockChart).not.toHaveBeenCalled();
  });
});
