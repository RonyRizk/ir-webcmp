import { Component, Event, EventEmitter, Host, Prop, State, h } from '@stencil/core';
import { createColumnHelper } from '@tanstack/table-core';
import { MarketplaceSchema, type Marketplace } from '@/services/countries';
import { t } from '@/services/locale/t';
import { AddAction, RowAction } from '../../row-action';
import { ACTIONS_COLUMN, INITIAL_TABLE_VIEW, SearchableTable, type TableView } from '../../searchable-table';

export interface LinkedMarketplace extends Marketplace {
  /** English names of every country linked to it, the edited one included. */
  countryNames: string[];
}

@Component({
  tag: 'ir-country-marketplaces-table',
  styleUrls: ['ir-country-marketplaces-table.css', '../../searchable-table.css', '../../../../common/table.css'],
  scoped: true,
})
export class IrCountryMarketplacesTable {
  @Prop() marketplaces: LinkedMarketplace[] = [];
  /** Every saved marketplace, linked or not. Their names cannot be given to another one. */
  @Prop() savedMarketplaces: Marketplace[] = [];

  @State() view: TableView = INITIAL_TABLE_VIEW;

  @Event() linkMarketplace: EventEmitter<void>;
  @Event() unlinkMarketplace: EventEmitter<Marketplace>;
  /** A marketplace renamed in the table itself. */
  @Event() marketplaceChange: EventEmitter<Marketplace>;

  private columnHelper = createColumnHelper<LinkedMarketplace>();

  private canRename(marketplace: Marketplace, name: string): boolean {
    const result = MarketplaceSchema.shape.name.safeParse(name);
    if (!result.success) return false;
    const others = [...this.savedMarketplaces, ...this.marketplaces].filter(({ id }) => id !== marketplace.id);
    return !others.some(other => other.name.toLowerCase() === result.data.toLowerCase());
  }

  /** Built on render so the headers follow a language switch. */
  private get columns() {
    return [
      this.columnHelper.accessor('name', {
        header: t('Lcz_Name', { fallback: 'Name' }),
        cell: info => {
          const { id, name } = info.row.original;
          return (
            <ir-editable-cell
              label={t('Lcz_Name', { fallback: 'Name' })}
              value={name}
              validate={text => this.canRename(info.row.original, text)}
              onCellCommit={e => this.marketplaceChange.emit({ id, name: e.detail })}
            >
              {name}
            </ir-editable-cell>
          );
        },
      }),
      this.columnHelper.accessor(marketplace => marketplace.countryNames.join(', '), {
        id: 'countries',
        header: t('Lcz_LinkedCountries', { fallback: 'Linked countries' }),
        cell: info => <span class="marketplace__countries">{info.getValue()}</span>,
      }),
      this.columnHelper.display({
        id: ACTIONS_COLUMN,
        header: '',
        cell: info => (
          <div class="row-actions">
            <RowAction
              icon="trash-can"
              label={t('Lcz_UnlinkMarketplace', { fallback: 'Unlink %1', params: [info.row.original.name] })}
              onAction={() => this.unlinkMarketplace.emit(info.row.original)}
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
          rows={this.marketplaces}
          columns={this.columns}
          view={this.view}
          onViewChange={view => (this.view = view)}
          searchLabel={t('Lcz_SearchMarketplaces', { fallback: 'Search marketplaces' })}
          recordLabel={t('Lcz_MarketplacesRecordLabel', { fallback: 'marketplaces' })}
          emptyIcon="store"
          emptyMessage={t('Lcz_NoMarketplacesYet', { fallback: 'No marketplaces yet' })}
          action={<AddAction label={t('Lcz_LinkMarketplace', { fallback: 'Link marketplace' })} onAction={() => this.linkMarketplace.emit()}></AddAction>}
        ></SearchableTable>
      </Host>
    );
  }
}
