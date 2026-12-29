import { Component, Event, EventEmitter, Host, Prop, State, h } from '@stencil/core';
import { createColumnHelper } from '@tanstack/table-core';
import { CitySchema, type City } from '@/services/countries';
import { inputEditor, selectEditor } from '@/components/ui/ir-editable-cell/editors';
import { t } from '@/services/locale/t';
import { toPermalink } from '@/components/ui/ir-input/masks';
import { parseCoordinateCell } from '../../coordinate';
import { COUNTRY_DEFAULT_OFFSET, formatGmtOffset, getCityOffsetOptions } from '../../gmt-offset';
import { AddAction, MapAction, RowAction } from '../../row-action';
import { ACTIONS_COLUMN, INITIAL_TABLE_VIEW, SearchableTable, type TableView, sortByNumber } from '../../searchable-table';

@Component({
  tag: 'ir-country-cities-table',
  styleUrls: ['ir-country-cities-table.css', '../../searchable-table.css', '../../../../common/table.css'],
  scoped: true,
})
export class IrCountryCitiesTable {
  @Prop() cities: City[] = [];
  /** Shown for the cities that follow their country's offset. */
  @Prop() countryGmtOffset: number | null;
  /** The offsets a city can have of its own. */
  @Prop() gmtOffsets: number[] = [];

  @State() view: TableView = INITIAL_TABLE_VIEW;

  @Event() createCity: EventEmitter<void>;
  @Event() editCity: EventEmitter<City>;
  @Event() removeCity: EventEmitter<City>;
  /** A city edited in the table itself, with the change applied. */
  @Event() cityChange: EventEmitter<City>;

  private columnHelper = createColumnHelper<City>();

  /** The city's own offset, else its country's. Undefined while the country has none yet. */
  private getOffset = (city: City): number | undefined => city.gmt_offset ?? this.countryGmtOffset ?? undefined;

  private renderNameCell(city: City, label: string) {
    return (
      <ir-editable-cell
        label={label}
        value={city.name}
        validate={text => CitySchema.shape.name.safeParse(text).success}
        onCellCommit={e => this.cityChange.emit({ ...city, name: e.detail })}
      >
        {city.name}
      </ir-editable-cell>
    );
  }

  private renderPermalinkCell(city: City, label: string) {
    return (
      <ir-editable-cell
        label={label}
        value={city.permalink}
        editor={inputEditor({ mask: 'permalink' })}
        validate={text => CitySchema.shape.permalink.safeParse(toPermalink(text)).success}
        // Enter commits before the mask has tidied the text.
        onCellCommit={e => this.cityChange.emit({ ...city, permalink: toPermalink(e.detail) })}
      >
        {city.permalink}
      </ir-editable-cell>
    );
  }

  private renderCoordinateCell(city: City, field: 'latitude' | 'longitude', label: string) {
    return (
      <ir-editable-cell
        label={label}
        value={city[field]?.toString() ?? ''}
        editor={inputEditor({ inputmode: 'decimal' })}
        validate={text => parseCoordinateCell(field, text) !== null}
        onCellCommit={e => this.cityChange.emit({ ...city, ...parseCoordinateCell(field, e.detail) })}
      >
        {city[field]}
      </ir-editable-cell>
    );
  }

  /** Built on render so the headers follow a language switch. */
  private get columns() {
    const labels = {
      name: t('Lcz_Name', { fallback: 'Name' }),
      gmt_offset: t('Lcz_GmtOffset', { fallback: 'GMT offset' }),
      latitude: t('Lcz_Latitude', { fallback: 'Latitude' }),
      longitude: t('Lcz_Longitude', { fallback: 'Longitude' }),
      permalink: t('Lcz_Permalink', { fallback: 'Permalink' }),
    };
    const offsetOptions = getCityOffsetOptions(this.countryGmtOffset, this.gmtOffsets);
    return [
      this.columnHelper.accessor('name', { header: labels.name, cell: info => this.renderNameCell(info.row.original, labels.name) }),
      this.columnHelper.accessor(
        city => {
          const offset = this.getOffset(city);
          return offset === undefined ? undefined : formatGmtOffset(offset);
        },
        {
          id: 'gmt_offset',
          header: labels.gmt_offset,
          sortingFn: sortByNumber<City>(this.getOffset),
          cell: info => {
            const city = info.row.original;
            return (
              <ir-editable-cell
                label={labels.gmt_offset}
                value={city.gmt_offset?.toString() ?? COUNTRY_DEFAULT_OFFSET}
                editor={selectEditor({ options: offsetOptions })}
                onCellCommit={e => this.cityChange.emit({ ...city, gmt_offset: e.detail === COUNTRY_DEFAULT_OFFSET ? null : Number(e.detail) })}
              >
                {info.getValue()}
              </ir-editable-cell>
            );
          },
        },
      ),
      this.columnHelper.accessor('latitude', {
        header: labels.latitude,
        sortingFn: sortByNumber<City>(city => city.latitude),
        cell: info => this.renderCoordinateCell(info.row.original, 'latitude', labels.latitude),
      }),
      this.columnHelper.accessor('longitude', {
        header: labels.longitude,
        sortingFn: sortByNumber<City>(city => city.longitude),
        cell: info => this.renderCoordinateCell(info.row.original, 'longitude', labels.longitude),
      }),
      this.columnHelper.accessor('permalink', { header: labels.permalink, cell: info => this.renderPermalinkCell(info.row.original, labels.permalink) }),
      this.columnHelper.accessor(city => city.pois.length, {
        id: 'pois',
        header: t('Lcz_PointsOfInterest', { fallback: 'POI' }),
        sortingFn: sortByNumber<City>(city => city.pois.length),
        // A count is not something to search for: "1" would match nearly every city.
        enableGlobalFilter: false,
      }),
      this.columnHelper.display({
        id: ACTIONS_COLUMN,
        header: '',
        cell: info => {
          const city = info.row.original;
          return (
            <div class="row-actions">
              <MapAction place={city}></MapAction>
              <RowAction icon="edit" label={t('Lcz_EditFieldAriaLabel', { fallback: 'Edit %1', params: [city.name] })} onAction={() => this.editCity.emit(city)}></RowAction>
              <RowAction icon="trash-can" label={t('Lcz_RemoveFile', { fallback: 'Remove %1', params: [city.name] })} onAction={() => this.removeCity.emit(city)}></RowAction>
            </div>
          );
        },
      }),
    ];
  }

  render() {
    return (
      <Host>
        <SearchableTable
          rows={this.cities}
          columns={this.columns}
          view={this.view}
          onViewChange={view => (this.view = view)}
          searchLabel={t('Lcz_SearchCities', { fallback: 'Search cities' })}
          recordLabel={t('Lcz_CitiesRecordLabel', { fallback: 'cities' })}
          emptyIcon="city"
          action={<AddAction label={t('Lcz_NewCity', { fallback: 'New city' })} onAction={() => this.createCity.emit()}></AddAction>}
          emptyMessage={t('Lcz_NoCitiesYet', { fallback: 'No cities yet' })}
        ></SearchableTable>
      </Host>
    );
  }
}
