import { Component, Event, EventEmitter, Host, Prop, State, h } from '@stencil/core';
import { createColumnHelper } from '@tanstack/table-core';
import { PoiBaseSchema, type Poi } from '@/services/countries';
import { inputEditor, selectEditor } from '@/components/ui/ir-editable-cell/editors';
import { t } from '@/services/locale/t';
import { parseCoordinateCell } from '../../../coordinate';
import { AddAction, MapAction, RowAction } from '../../../row-action';
import { ACTIONS_COLUMN, INITIAL_TABLE_VIEW, SearchableTable, type TableView, sortByNumber } from '../../../searchable-table';

type PoiTypes = Pick<Poi, 'is_pickup_location' | 'is_area'>;

/** Every way to type a point of interest. Having none is not one of them. */
const TYPE_CHOICES: Record<string, PoiTypes> = {
  pickup: { is_pickup_location: true, is_area: false },
  area: { is_pickup_location: false, is_area: true },
  both: { is_pickup_location: true, is_area: true },
};

@Component({
  tag: 'ir-city-pois-table',
  styleUrls: ['ir-city-pois-table.css', '../../../searchable-table.css', '../../../../../common/table.css'],
  scoped: true,
})
export class IrCityPoisTable {
  @Prop() pois: Poi[] = [];

  @State() view: TableView = INITIAL_TABLE_VIEW;

  @Event() createPoi: EventEmitter<void>;
  @Event() editPoi: EventEmitter<Poi>;
  @Event() removePoi: EventEmitter<Poi>;
  /** A point of interest edited in the table itself, with the change applied. */
  @Event() poiChange: EventEmitter<Poi>;

  private columnHelper = createColumnHelper<Poi>();

  private getTypes(poi: PoiTypes): string[] {
    return [poi.is_pickup_location && t('Lcz_PickupLocation', { fallback: 'Pick-up location' }), poi.is_area && t('Lcz_Area', { fallback: 'Area' })].filter(Boolean);
  }

  private getTypeChoice(poi: Poi): string {
    return Object.keys(TYPE_CHOICES).find(key => TYPE_CHOICES[key].is_pickup_location === poi.is_pickup_location && TYPE_CHOICES[key].is_area === poi.is_area);
  }

  private coordinateColumn(field: 'latitude' | 'longitude', label: string) {
    return this.columnHelper.accessor(field, {
      header: label,
      sortingFn: sortByNumber<Poi>(poi => poi[field]),
      cell: info => (
        <ir-editable-cell
          label={label}
          value={String(info.getValue())}
          editor={inputEditor({ inputmode: 'decimal' })}
          validate={text => parseCoordinateCell(field, text) !== null}
          onCellCommit={e => this.poiChange.emit({ ...info.row.original, ...parseCoordinateCell(field, e.detail) })}
        >
          {info.getValue()}
        </ir-editable-cell>
      ),
    });
  }

  /** Built on render so the headers follow a language switch. */
  private get columns() {
    const typeOptions = Object.entries(TYPE_CHOICES).map(([value, types]) => ({ value, label: this.getTypes(types).join(', ') }));
    return [
      this.columnHelper.accessor('name', {
        header: t('Lcz_Name', { fallback: 'Name' }),
        cell: info => (
          <ir-editable-cell
            label={t('Lcz_Name', { fallback: 'Name' })}
            value={info.getValue()}
            validate={text => PoiBaseSchema.shape.name.safeParse(text).success}
            onCellCommit={e => this.poiChange.emit({ ...info.row.original, name: e.detail })}
          >
            {info.getValue()}
          </ir-editable-cell>
        ),
      }),
      this.coordinateColumn('latitude', t('Lcz_Latitude', { fallback: 'Latitude' })),
      this.coordinateColumn('longitude', t('Lcz_Longitude', { fallback: 'Longitude' })),
      this.columnHelper.accessor(poi => this.getTypes(poi).join(', '), {
        id: 'type',
        header: t('Lcz_Type', { fallback: 'Type' }),
        cell: info => (
          <ir-editable-cell
            class="poi__type-cell"
            label={t('Lcz_Type', { fallback: 'Type' })}
            value={this.getTypeChoice(info.row.original)}
            editor={selectEditor({ options: typeOptions })}
            onCellCommit={e => this.poiChange.emit({ ...info.row.original, ...TYPE_CHOICES[e.detail] })}
          >
            <span class="poi__types">
              {this.getTypes(info.row.original).map(type => (
                <wa-tag key={type} size="s" variant="neutral" appearance="outlined">
                  {type}
                </wa-tag>
              ))}
            </span>
          </ir-editable-cell>
        ),
      }),
      this.columnHelper.display({
        id: ACTIONS_COLUMN,
        header: '',
        cell: info => {
          const poi = info.row.original;
          return (
            <div class="row-actions">
              <MapAction place={poi}></MapAction>
              <RowAction icon="edit" label={t('Lcz_EditFieldAriaLabel', { fallback: 'Edit %1', params: [poi.name] })} onAction={() => this.editPoi.emit(poi)}></RowAction>
              <RowAction icon="trash-can" label={t('Lcz_RemoveFile', { fallback: 'Remove %1', params: [poi.name] })} onAction={() => this.removePoi.emit(poi)}></RowAction>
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
          rows={this.pois}
          columns={this.columns}
          view={this.view}
          onViewChange={view => (this.view = view)}
          searchLabel={t('Lcz_SearchPointsOfInterest', { fallback: 'Search POIs' })}
          recordLabel={t('Lcz_PointsOfInterestRecordLabel', { fallback: 'POIs' })}
          emptyIcon="location-dot"
          emptyMessage={t('Lcz_NoPointsOfInterestYet', { fallback: 'No POIs yet' })}
          action={<AddAction label={t('Lcz_NewPointOfInterest', { fallback: 'New POI' })} onAction={() => this.createPoi.emit()}></AddAction>}
        ></SearchableTable>
      </Host>
    );
  }
}
