import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';
import { CountrySchema, type Country } from '@/services/countries';
import { t } from '@/services/locale/t';
import { getOffsetOptions } from '../../gmt-offset';
import type { CountrySetup } from '../../types';

const TEXT_EVENTS = 'text-change input input-change';

/** The country's own fields. Controlled: the drawer owns the draft and handles the submit. */
@Component({
  tag: 'ir-country-editor-form',
  styleUrl: 'ir-country-editor-form.css',
  scoped: true,
})
export class IrCountryEditorForm {
  @Prop() formId: string;
  @Prop() country: Country;
  @Prop() setup: CountrySetup;

  @Event() countryFieldChange: EventEmitter<Partial<Country>>;
  @Event() countryFormSubmit: EventEmitter<void>;

  private renderTextField(field: 'ref' | 'english_name' | 'abbreviation' | 'phone_prefix', label: string) {
    return (
      <ir-validator schema={CountrySchema.shape[field]} value={this.country[field]} valueEvent={TEXT_EVENTS}>
        <ir-input
          class={{ 'country-form__dial-code': field === 'phone_prefix' }}
          label={label}
          value={this.country[field]}
          onText-change={(e: CustomEvent<string>) => this.countryFieldChange.emit({ [field]: e.detail })}
        ></ir-input>
      </ir-validator>
    );
  }

  render() {
    const { gmt_offset, currency, level_two_naming } = this.country;
    return (
      <form
        id={this.formId}
        class="editor__form"
        onSubmit={e => {
          e.preventDefault();
          this.countryFormSubmit.emit();
        }}
      >
        <h3 class="editor__heading">{t('Lcz_General', { fallback: 'General' })}</h3>
        {this.renderTextField('ref', t('Lcz_Reference', { fallback: 'Reference' }))}
        {this.renderTextField('english_name', t('Lcz_EnglishName', { fallback: 'English name' }))}
        {this.renderTextField('abbreviation', t('Lcz_Abbreviation', { fallback: 'Abbreviation' }))}
        {this.renderTextField('phone_prefix', t('Lcz_DialCode', { fallback: 'Dial code' }))}
        {/* The selects hold ids while the schema checks the picked value, so they validate on `value` alone. */}
        <ir-validator schema={CountrySchema.shape.gmt_offset} value={gmt_offset} valueEvent="">
          <wa-select
            size="s"
            label={t('Lcz_GmtOffset', { fallback: 'GMT offset' })}
            value={gmt_offset?.toString()}
            defaultValue={gmt_offset?.toString()}
            onchange={e => this.countryFieldChange.emit({ gmt_offset: Number((e.target as HTMLSelectElement).value) })}
          >
            {getOffsetOptions(this.setup.gmtOffsets).map(option => (
              <wa-option key={option.value} value={option.value}>
                {option.label}
              </wa-option>
            ))}
          </wa-select>
        </ir-validator>

        <ir-validator schema={CountrySchema.shape.currency} value={currency} valueEvent="">
          <wa-select
            size="s"
            label={t('Lcz_BaseCurrency', { fallback: 'Base currency' })}
            value={currency?.id.toString()}
            defaultValue={currency?.id.toString()}
            onchange={e => {
              const id = (e.target as HTMLSelectElement).value;
              this.countryFieldChange.emit({ currency: this.setup.currencies.find(c => c.id.toString() === id) ?? null });
            }}
          >
            {this.setup.currencies.map(c => (
              <wa-option key={c.id} value={c.id.toString()}>
                {c.code}
              </wa-option>
            ))}
          </wa-select>
        </ir-validator>

        <wa-select
          class="editor__field--wide country-form__naming"
          size="s"
          withClear
          label={t('Lcz_LevelTwoNaming', { fallback: 'Level 2 naming' })}
          value={level_two_naming?.code}
          defaultValue={level_two_naming?.code}
          onchange={e => {
            const code = (e.target as HTMLSelectElement).value;
            this.countryFieldChange.emit({ level_two_naming: this.setup.levelTwoNamings.find(l => l.code === code) ?? null });
          }}
        >
          {this.setup.levelTwoNamings.map(l => (
            <wa-option key={l.code} value={l.code}>
              {l.description}
            </wa-option>
          ))}
        </wa-select>
      </form>
    );
  }
}
