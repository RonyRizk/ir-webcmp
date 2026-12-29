import { Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { v4 } from 'uuid';
import { CitySchema, type City, type Poi } from '@/services/countries';
import { t } from '@/services/locale/t';
import { toPermalink } from '@/components/ui/ir-input/masks';
import { CountBadge } from '../../count-badge';
import { nextDraftId, removeById, upsertById } from '../../draft-items';
import type { Removal } from '../../ir-removal-dialog/ir-removal-dialog';
import { COUNTRY_DEFAULT_OFFSET, getCityOffsetOptions } from '../../gmt-offset';
import { returnToRefusedEdit } from '@/components/ui/ir-editable-cell/refused-edit';

const TEXT_EVENTS = 'text-change input input-change';

const createBlankPoi = (id: number): Poi => ({ id, name: '', latitude: null, longitude: null, is_pickup_location: false, is_area: false });

/** Edits one city of the country draft. Hands the result back on Done; the country's Save persists it. */
@Component({
  tag: 'ir-city-editor-drawer',
  styleUrl: 'ir-city-editor-drawer.css',
  scoped: true,
})
export class IrCityEditorDrawer {
  @Element() el: HTMLIrCityEditorDrawerElement;

  /** The city to edit. The drawer is open while this is set. */
  @Prop() city: City | null = null;
  @Prop() isNew: boolean = false;
  @Prop() countryGmtOffset: number | null;
  /** The offsets a city can have of its own. */
  @Prop() gmtOffsets: number[] = [];

  @State() draft: City | null = null;
  /** The point of interest open in its dialog. */
  @State() editedPoi: Poi | null = null;
  /** The removal waiting for the user's confirmation. */
  @State() removal: Removal | null = null;

  @Event() cityDone: EventEmitter<City>;
  @Event() cityEditorClose: EventEmitter<void>;

  private formId = `city-form__id-${v4()}`;

  @Watch('city')
  handleCityChange(city: City | null) {
    this.draft = city ? structuredClone(city) : null;
  }

  private updateDraft(changes: Partial<City>) {
    this.draft = { ...this.draft, ...changes };
  }

  private askToRemovePoi(poi: Poi) {
    this.removal = {
      message: t('Lcz_AreYouSureDeleteNamed', { fallback: 'Are you sure you want to delete %1?', params: [poi.name] }),
      confirmLabel: t('Lcz_Delete', { fallback: 'Delete' }),
      apply: () => this.updateDraft({ pois: removeById(this.draft.pois, poi.id) }),
    };
  }

  private submit() {
    if (returnToRefusedEdit(this.el)) return;
    const { permalink } = this.draft;
    // Enter submits before the mask has tidied the text. One that was not edited stays as it is: it may be in use.
    const result = CitySchema.safeParse({ ...this.draft, permalink: permalink === this.city.permalink ? permalink : toPermalink(permalink) });
    if (result.success) this.cityDone.emit(result.data);
  }

  private renderForm() {
    const { name, permalink, gmt_offset, latitude, longitude } = this.draft;
    const offsetValue = gmt_offset?.toString() ?? COUNTRY_DEFAULT_OFFSET;
    return (
      <form
        id={this.formId}
        class="editor__form"
        onSubmit={e => {
          e.preventDefault();
          this.submit();
        }}
      >
        <h3 class="editor__heading">{t('Lcz_General', { fallback: 'General' })}</h3>
        <ir-validator class="editor__field--wide" schema={CitySchema.shape.name} value={name} valueEvent={TEXT_EVENTS}>
          <ir-input label={t('Lcz_Name', { fallback: 'Name' })} value={name} onText-change={(e: CustomEvent<string>) => this.updateDraft({ name: e.detail })}></ir-input>
        </ir-validator>
        <ir-validator class="editor__field--wide" schema={CitySchema.shape.permalink} value={permalink} valueEvent={TEXT_EVENTS}>
          <ir-input
            label={t('Lcz_Permalink', { fallback: 'Permalink' })}
            mask="permalink"
            value={permalink}
            onText-change={(e: CustomEvent<string>) => this.updateDraft({ permalink: e.detail })}
          ></ir-input>
        </ir-validator>
        <wa-select
          class="editor__field--wide"
          size="s"
          label={t('Lcz_GmtOffset', { fallback: 'GMT offset' })}
          value={offsetValue}
          defaultValue={offsetValue}
          onchange={e => {
            const value = (e.target as HTMLSelectElement).value;
            this.updateDraft({ gmt_offset: value === COUNTRY_DEFAULT_OFFSET ? null : Number(value) });
          }}
        >
          {getCityOffsetOptions(this.countryGmtOffset, this.gmtOffsets).map(option => (
            <wa-option key={option.value} value={option.value}>
              {option.label}
            </wa-option>
          ))}
        </wa-select>
        <ir-coordinate-fields latitude={latitude} longitude={longitude} onCoordinatesChange={e => this.updateDraft(e.detail)}></ir-coordinate-fields>
      </form>
    );
  }

  render() {
    return (
      <Host data-testid="city-editor-drawer">
        <ir-drawer
          style={{ '--ir-drawer-width': '84rem' }}
          lightDismiss={false}
          label={this.isNew ? t('Lcz_NewCity', { fallback: 'New city' }) : t('Lcz_EditFieldAriaLabel', { fallback: 'Edit %1', params: [this.city?.name ?? ''] })}
          open={!!this.city}
          onDrawerHide={e => {
            e.stopPropagation();
            this.cityEditorClose.emit();
          }}
        >
          {this.draft && (
            <div class="editor editor--split">
              <section class="editor__details" aria-label={t('Lcz_General', { fallback: 'General' })}>
                <wa-card appearance="plain" class="editor__card">
                  {this.renderForm()}
                </wa-card>
              </section>
              <section class="editor__lists" aria-label={t('Lcz_PointsOfInterest', { fallback: 'POI' })}>
                <wa-card appearance="plain" class="editor__card">
                  <h3 slot="header" class="editor__heading">
                    {t('Lcz_PointsOfInterest', { fallback: 'POI' })}
                    <CountBadge count={this.draft.pois.length}></CountBadge>
                  </h3>
                  <ir-city-pois-table
                    pois={this.draft.pois}
                    onCreatePoi={() => (this.editedPoi = createBlankPoi(nextDraftId(this.draft.pois)))}
                    onEditPoi={e => (this.editedPoi = e.detail)}
                    onPoiChange={e => this.updateDraft({ pois: upsertById(this.draft.pois, e.detail) })}
                    onRemovePoi={e => this.askToRemovePoi(e.detail)}
                  ></ir-city-pois-table>
                </wa-card>
              </section>
            </div>
          )}
          <div slot="footer" class="editor__footer">
            <ir-custom-button size="m" data-drawer="close" appearance="filled" variant="neutral">
              {t('Lcz_Cancel', { fallback: 'Cancel' })}
            </ir-custom-button>
            <ir-custom-button size="m" type="submit" form={this.formId} appearance="accent" variant="brand">
              {t('Lcz_Done', { fallback: 'Done' })}
            </ir-custom-button>
          </div>
        </ir-drawer>
        <ir-poi-editor-dialog
          poi={this.editedPoi}
          isNew={!this.draft?.pois.some(poi => poi.id === this.editedPoi?.id)}
          onPoiDone={e => {
            this.updateDraft({ pois: upsertById(this.draft.pois, e.detail) });
            this.editedPoi = null;
          }}
          onPoiEditorClose={() => (this.editedPoi = null)}
        ></ir-poi-editor-dialog>
        <ir-removal-dialog
          removal={this.removal}
          onRemovalDialogClose={e => {
            e.stopPropagation();
            this.removal = null;
          }}
        ></ir-removal-dialog>
      </Host>
    );
  }
}
