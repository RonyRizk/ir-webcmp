import { Component, Event, EventEmitter, Host, Prop, State, h } from '@stencil/core';
import { createColumnHelper } from '@tanstack/table-core';
import { CountrySchema, type Country } from '@/services/countries';
import { t } from '@/services/locale/t';
import { formatGmtOffset, getOffsetOptions } from '../gmt-offset';
import { type EditableCellOption, inputEditor, selectEditor } from '@/components/ui/ir-editable-cell/editors';
import { RowAction } from '../row-action';
import { ACTIONS_COLUMN, INITIAL_TABLE_VIEW, SearchableTable, type TableView, sortByNumber } from '../searchable-table';
import type { CountrySetup } from '../types';

/** An edit made in the table itself. Only the changed fields: the row may be older than the country it edits. */
export interface CountryChange {
  id: number;
  changes: Partial<Country>;
}

/** Option for a country without a level 2 naming. */
const NO_NAMING = 'none';

@Component({
  tag: 'ir-countries-table',
  styleUrls: ['ir-countries-table.css', '../searchable-table.css', '../../../common/table.css'],
  scoped: true,
})
export class IrCountriesTable {
  @Prop() countries: Country[] = [];
  /** The lists the offset, currency and naming columns pick from. */
  @Prop() setup: CountrySetup;

  @State() view: TableView = INITIAL_TABLE_VIEW;

  @Event() editCountry: EventEmitter<Country>;
  @Event() countryChange: EventEmitter<CountryChange>;

  private columnHelper = createColumnHelper<Country>();

  private textColumn(field: 'ref' | 'english_name' | 'abbreviation' | 'phone_prefix', header: string) {
    return this.columnHelper.accessor(field, {
      header,
      cell: info => (
        <ir-editable-cell
          label={header}
          value={info.getValue()}
          editor={inputEditor({ inputmode: field === 'phone_prefix' ? 'tel' : 'text' })}
          validate={text => CountrySchema.shape[field].safeParse(text).success}
          onCellCommit={e => this.countryChange.emit({ id: info.row.original.id, changes: { [field]: e.detail } })}
        >
          {/* Keeps the plus sign in front of the number in right-to-left languages. */}
          {field === 'phone_prefix' ? <bdi dir="ltr">{info.getValue()}</bdi> : info.getValue()}
        </ir-editable-cell>
      ),
    });
  }

  private renderSelectCell(country: Country, label: string, text: string, value: string, options: EditableCellOption[], toChanges: (value: string) => Partial<Country>) {
    return (
      <ir-editable-cell
        label={label}
        value={value}
        editor={selectEditor({ options })}
        onCellCommit={e => this.countryChange.emit({ id: country.id, changes: toChanges(e.detail) })}
      >
        {text}
      </ir-editable-cell>
    );
  }

  /** Built on render so the headers follow a language switch. */
  private get columns() {
    const { currencies, levelTwoNamings, gmtOffsets } = this.setup;
    const offsetLabel = t('Lcz_GmtOffset', { fallback: 'GMT offset' });
    const currencyLabel = t('Lcz_BaseCurrency', { fallback: 'Base currency' });
    const namingLabel = t('Lcz_LevelTwoNaming', { fallback: 'Level 2 naming' });
    const noNamingLabel = t('Lcz_None', { fallback: 'None' });
    const offsetOptions = getOffsetOptions(gmtOffsets);
    const currencyOptions = currencies.map(currency => ({ value: currency.id.toString(), label: currency.code }));
    const namingOptions = [{ value: NO_NAMING, label: noNamingLabel }, ...levelTwoNamings.map(naming => ({ value: naming.code, label: naming.description }))];
    return [
      this.textColumn('ref', t('Lcz_Reference', { fallback: 'Reference' })),
      this.textColumn('english_name', t('Lcz_EnglishName', { fallback: 'English name' })),
      this.textColumn('abbreviation', t('Lcz_Abbreviation', { fallback: 'Abbreviation' })),
      this.columnHelper.accessor(country => formatGmtOffset(country.gmt_offset), {
        id: 'gmt_offset',
        header: offsetLabel,
        sortingFn: sortByNumber<Country>(country => country.gmt_offset),
        cell: ({ row, getValue }) =>
          this.renderSelectCell(row.original, offsetLabel, getValue(), row.original.gmt_offset.toString(), offsetOptions, value => ({ gmt_offset: Number(value) })),
      }),
      this.columnHelper.accessor(country => country.currency.code, {
        id: 'currency',
        header: currencyLabel,
        cell: ({ row, getValue }) =>
          this.renderSelectCell(row.original, currencyLabel, getValue(), row.original.currency.id.toString(), currencyOptions, value => ({
            currency: currencies.find(currency => currency.id.toString() === value),
          })),
      }),
      this.textColumn('phone_prefix', t('Lcz_DialCode', { fallback: 'Dial code' })),
      this.columnHelper.accessor(country => country.level_two_naming?.description ?? noNamingLabel, {
        id: 'level_two_naming',
        header: namingLabel,
        cell: ({ row, getValue }) =>
          this.renderSelectCell(row.original, namingLabel, getValue(), row.original.level_two_naming?.code ?? NO_NAMING, namingOptions, value => ({
            level_two_naming: levelTwoNamings.find(naming => naming.code === value) ?? null,
          })),
      }),
      this.columnHelper.display({
        id: ACTIONS_COLUMN,
        header: '',
        cell: info => (
          <div class="row-actions">
            <RowAction
              icon="edit"
              label={t('Lcz_EditFieldAriaLabel', { fallback: 'Edit %1', params: [info.row.original.english_name] })}
              onAction={() => this.editCountry.emit(info.row.original)}
            ></RowAction>
          </div>
        ),
      }),
    ];
  }

  render() {
    return (
      <Host>
        <SearchableTable
          fill
          rows={this.countries}
          columns={this.columns}
          view={this.view}
          onViewChange={view => (this.view = view)}
          searchLabel={t('Lcz_SearchCountries', { fallback: 'Search countries' })}
          recordLabel={t('Lcz_CountriesRecordLabel', { fallback: 'countries' })}
        ></SearchableTable>
      </Host>
    );
  }
}
