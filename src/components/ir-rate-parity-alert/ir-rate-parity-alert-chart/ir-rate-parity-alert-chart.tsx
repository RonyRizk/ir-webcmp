import { Component, Element, Prop, h } from '@stencil/core';
import { Chart, registerables, type Plugin } from 'chart.js';
import type { RateParityAlertItem } from '@/services/system/types';
import { t } from '@/services/locale/t';
import { formatAmount, formatCount, formatPercent } from '@/utils/number';
import { getEnglishName } from '../utils';

Chart.register(...registerables);

const MAX_PROPERTIES = 50;
/** Left out of the chart, as the API names them. The table still lists them. */
const EXCLUDED_COUNTRIES = ['Saudi Arabia', 'Egypt'];
const ROW_HEIGHT_REM = 1.75;

/** Ranks the given properties by how far their direct rate is above the lowest OTA. */
@Component({
  tag: 'ir-rate-parity-alert-chart',
  styleUrl: 'ir-rate-parity-alert-chart.css',
  scoped: true,
})
export class IrRateParityAlertChart {
  @Element() el: HTMLElement;

  /** Properties to rank. */
  @Prop() items: RateParityAlertItem[] = [];

  private canvas?: HTMLCanvasElement;
  private chart?: Chart<'bar', number[]>;

  componentDidRender() {
    this.drawChart();
  }

  disconnectedCallback() {
    this.chart?.destroy();
    this.chart = undefined;
  }

  private getCssVar(name: string): string {
    return getComputedStyle(this.el).getPropertyValue(name).trim();
  }

  private get eligibleItems() {
    return this.items.filter(item => !EXCLUDED_COUNTRIES.includes(item.country));
  }

  private get ranking() {
    return this.eligibleItems.sort((a, b) => b.pct_higher - a.pct_higher).slice(0, MAX_PROPERTIES);
  }

  private formatDifference(value: number) {
    return formatPercent(value, { maximumFractionDigits: 1, signDisplay: 'always' });
  }

  /** Keeps long names from squeezing the bars, more so on phones. The invisible marks keep "35 Rooms" in order under RTL. */
  private shortenName(name: string) {
    const maxLength = this.canvas.parentElement.clientWidth < 480 ? 16 : 32;
    const shortName = getEnglishName(name);
    const label = shortName.length > maxLength ? `${shortName.slice(0, maxLength - 1).trimEnd()}…` : shortName;
    return `\u2068${label}\u2069`;
  }

  /** Writes each difference at the end of its bar, so the chart needs no value axis. */
  private buildValueLabelsPlugin(color: string, isRtl: boolean): Plugin<'bar'> {
    return {
      id: 'rateParityValueLabels',
      afterDatasetsDraw: chart => {
        const { ctx, data } = chart;
        ctx.save();
        ctx.fillStyle = color;
        ctx.font = `600 12px ${getComputedStyle(this.el).fontFamily}`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = isRtl ? 'right' : 'left';
        chart.getDatasetMeta(0).data.forEach((bar, index) => {
          ctx.fillText(this.formatDifference(data.datasets[0].data[index] as number), bar.x + (isRtl ? -8 : 8), bar.y);
        });
        ctx.restore();
      },
    };
  }

  /** Redrawn from scratch on every render, so it also follows a language or direction change. */
  private drawChart() {
    this.chart?.destroy();
    this.chart = undefined;
    if (!this.canvas) {
      return;
    }
    const bars = this.ranking;
    const isRtl = getComputedStyle(this.el).direction === 'rtl';
    const barColor = this.getCssVar('--wa-color-brand-fill-loud');
    const textColor = this.getCssVar('--wa-color-text-normal');
    const font = { family: getComputedStyle(this.el).fontFamily, size: 12 };

    this.chart = new Chart(this.canvas, {
      type: 'bar',
      data: {
        labels: bars.map(bar => bar.property_name),
        datasets: [{ data: bars.map(bar => bar.pct_higher), backgroundColor: barColor, hoverBackgroundColor: barColor, borderRadius: 4, maxBarThickness: 16 }],
      },
      plugins: [this.buildValueLabelsPlugin(textColor, isRtl)],
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        // The whole row answers to the pointer, not just the bar.
        interaction: { mode: 'index', axis: 'y', intersect: false },
        // Room for the longest bar's value.
        layout: { padding: isRtl ? { left: 64 } : { right: 64 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            displayColors: false,
            rtl: isRtl,
            textDirection: isRtl ? 'rtl' : 'ltr',
            titleFont: font,
            bodyFont: font,
            callbacks: {
              label: ({ dataIndex }) => {
                const { currency_symbol, direct_nightly, lowest_ota_nightly, lowest_ota_name } = bars[dataIndex];
                return [
                  `${t('Lcz_DirectRate', { fallback: 'Direct rate' })}: ${formatAmount(currency_symbol, direct_nightly)}`,
                  `${t('Lcz_LowestOta', { fallback: 'Lowest OTA' })}: ${formatAmount(currency_symbol, lowest_ota_nightly)} (${lowest_ota_name})`,
                ];
              },
            },
          },
        },
        scales: {
          x: { display: false, beginAtZero: true, reverse: isRtl },
          y: {
            position: isRtl ? 'right' : 'left',
            grid: { display: false },
            border: { display: false },
            ticks: { color: textColor, font, autoSkip: false, callback: (_value, index) => this.shortenName(bars[index].property_name) },
          },
        },
      },
    });
  }

  render() {
    const ranking = this.ranking;
    const total = this.eligibleItems.length;
    if (ranking.length === 0) {
      return (
        <wa-card>
          <div class="rate-parity-chart__empty">
            <ir-empty-state message={t('Lcz_NoDataFound', { fallback: 'No data found' })}></ir-empty-state>
          </div>
        </wa-card>
      );
    }
    return (
      <wa-card>
        <div class="rate-parity-chart">
          <h3 class="rate-parity-chart__heading">{t('Lcz_DifferenceFromLowestOta', { fallback: 'Difference from the lowest OTA' })}</h3>
          {total > ranking.length && (
            <p class="rate-parity-chart__note" data-testid="rate-parity-chart-note">
              {t('Lcz_TopOfTotalProperties', { fallback: 'Top %1 of %2 properties', params: [formatCount(ranking.length), formatCount(total)] })}
            </p>
          )}
          <div class="rate-parity-chart__canvas" style={{ height: `${ranking.length * ROW_HEIGHT_REM}rem` }}>
            <canvas ref={el => (this.canvas = el)} aria-hidden="true"></canvas>
            <ul class="sr-only">
              {ranking.map(item => (
                <li key={item.ac_id}>
                  {item.property_name}: {this.formatDifference(item.pct_higher)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </wa-card>
    );
  }
}
