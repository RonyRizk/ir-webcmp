import { SetupEntries } from '@/models/IBooking';
import WaSelect from '@awesome.me/webawesome/dist/components/select/select';
import { Component, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { z } from 'zod';
import { ChargeRule } from '../types';
import { getEntryValue } from '@/services/setup';
import { LocaleController } from '@/services/locale/locale.controller';
import { t } from '@/services/locale/t';

// Lazy message: built at module load, before any locale is fetched.
const taxSetupSchema = z.string({ errorMap: () => ({ message: t('Lcz_SelectASetupEntry', { fallback: 'Select a setup entry' }) }) }).min(1);

const MAX_TAX_PERCENTAGE = 30;

@Component({
  tag: 'ir-tax-input',
  styleUrl: 'ir-tax-input.css',
  shadow: true,
})
export class IrTaxInput {
  /**
   * List of setup entries used to populate the tax mode select.
   *
   * Each entry represents a tax application option
   * (e.g. Not Applicable, Inclusive, Exclusive).
   */
  @Prop() setupEntries: SetupEntries[] = [];

  /**
   * Label displayed above the percentage input.
   */
  @Prop() label: string;

  /**
   * Placeholder text shown in the percentage input.
   */
  @Prop() placeholder: string;

  /**
   * Disables the percentage input when true.
   *
   * Note: the input is also automatically disabled
   * when the selected tax mode is "Not Applicable".
   */
  @Prop() inputDisabled: boolean;

  /**
   * Current language used to resolve translated setup entry labels.
   * Defaults to English ("en").
   */
  @Prop() language: string = 'en';

  /**
   * Controlled charge rule value passed from the parent.
   *
   * This represents the committed tax state and is used
   * to sync the internal component state.
   */
  @Prop() chargeRule: ChargeRule;

  /**
   * Enables automatic validation behavior when true.
   */
  @Prop() autoValidate: boolean;

  /**
   * Internal working copy of the charge rule.
   *
   * This state is updated while the user is interacting
   * with the input/select and is only emitted when
   * a meaningful change is committed.
   */
  @State() tax: ChargeRule;

  /**
   * The percentage exactly as typed. Kept apart from `tax.value` because the number drops
   * what is still being typed: "1.0", on the way to "1.07", would be written back as "1".
   */
  @State() percentageText: string = '';

  /**
   * Emitted when the tax rule meaningfully changes.
   *
   * Emission happens on:
   * - input commit (IMask change / blur)
   * - tax mode selection change
   */
  @Event() taxChange: EventEmitter<ChargeRule>;

  componentWillLoad() {
    if (this.chargeRule) this.syncFromChargeRule(this.chargeRule);
  }

  private get isTaxInputDisabled() {
    return this.inputDisabled || this.tax?.mode === '002';
  }

  @Watch('chargeRule')
  handleTaxValueChange(newValue: ChargeRule, oldValue: ChargeRule) {
    if (newValue !== oldValue) {
      this.syncFromChargeRule(newValue);
    }
  }

  private syncFromChargeRule(chargeRule: ChargeRule) {
    this.updateTaxField(chargeRule);
    this.percentageText = this.tax.value?.toString() ?? '';
  }

  private updateTaxField(params: Partial<ChargeRule>) {
    this.tax = { ...(this.tax || {}), ...params };
  }

  render() {
    return (
      <Host class="ir-tax-input">
        <ir-validator
          form="tax-service-categories__form"
          class="ir-tax-input__percentage-wrapper"
          value={this.tax?.value ?? null}
          schema={this.isTaxInputDisabled ? z.number().nullable() : z.coerce.number().min(0).max(MAX_TAX_PERCENTAGE)}
        >
          <ir-input
            disabled={this.isTaxInputDisabled}
            value={this.percentageText}
            mask="percentage"
            max={MAX_TAX_PERCENTAGE}
            onChange={() => {
              this.taxChange.emit({ value: this.tax?.value ?? this.chargeRule?.value ?? null, mode: this.tax?.mode ?? this.chargeRule?.mode ?? '' });
            }}
            part="input"
            label={this.label}
            class="ir-tax-input__percentage"
            size="s"
            placeholder={this.placeholder}
            onText-change={e => {
              const inputValue = `${e.detail ?? ''}`.trim();
              // A lone "." is a decimal that hasn't been typed yet, not a number.
              const value = inputValue === '' || inputValue === '.' ? null : Number(inputValue);
              this.percentageText = inputValue;
              this.updateTaxField({ value });
            }}
          >
            <span slot="end" class="ir-tax-input__percentage-symbol">
              %
            </span>
          </ir-input>
        </ir-validator>
        <ir-validator form="tax-service-categories__form" class="ir-tax-input__select-wrapper" schema={taxSetupSchema} value={this.tax?.mode || ''}>
          <wa-select
            part="select"
            class="ir-tax-input__select"
            size="s"
            value={this.tax?.mode}
            defaultValue={this.tax?.mode}
            onchange={e => {
              const mode = (e.target as WaSelect).value.toString();
              this.updateTaxField({ mode });
              this.taxChange.emit({ value: this.tax?.value ?? this.chargeRule?.value ?? null, mode });
            }}
            placeholder={t('Lcz_SelectPlaceholder', { fallback: 'Select...' })}
          >
            {this.setupEntries.map(entry => (
              <wa-option key={entry.CODE_NAME} value={entry.CODE_NAME}>
                {getEntryValue({ entry, language: LocaleController.language })}
              </wa-option>
            ))}
          </wa-select>
        </ir-validator>
      </Host>
    );
  }
}
