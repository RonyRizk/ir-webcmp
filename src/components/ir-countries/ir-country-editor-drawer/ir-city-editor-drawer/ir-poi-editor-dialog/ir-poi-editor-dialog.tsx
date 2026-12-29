import { Component, Event, EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';
import { v4 } from 'uuid';
import { z } from 'zod';
import { PoiBaseSchema, PoiSchema, hasPoiType, type Poi } from '@/services/countries';
import { t } from '@/services/locale/t';

/** Edits one point of interest of the city draft. */
@Component({
  tag: 'ir-poi-editor-dialog',
  styleUrl: 'ir-poi-editor-dialog.css',
  scoped: true,
})
export class IrPoiEditorDialog {
  /** The point of interest to edit. The dialog is open while this is set. */
  @Prop() poi: Poi | null = null;
  @Prop() isNew: boolean = false;

  @State() draft: Poi | null = null;

  @Event() poiDone: EventEmitter<Poi>;
  @Event() poiEditorClose: EventEmitter<void>;

  private formId = `poi-form__id-${v4()}`;
  /** Validates whether a type is ticked. The message is read on failure, so it follows the language. */
  private typeSchema = z.boolean().superRefine((hasType, ctx) => {
    if (!hasType) ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('Lcz_SelectAtLeastOneType', { fallback: 'Select at least one type' }) });
  });

  @Watch('poi')
  handlePoiChange(poi: Poi | null) {
    this.draft = poi ? { ...poi } : null;
  }

  private updateDraft(changes: Partial<Poi>) {
    this.draft = { ...this.draft, ...changes };
  }

  private submit() {
    const result = PoiSchema.safeParse(this.draft);
    if (result.success) this.poiDone.emit(result.data);
  }

  private renderType(field: 'is_pickup_location' | 'is_area', label: string) {
    return (
      <wa-checkbox size="s" checked={this.draft[field]} defaultChecked={this.draft[field]} onchange={e => this.updateDraft({ [field]: (e.target as HTMLInputElement).checked })}>
        {label}
      </wa-checkbox>
    );
  }

  private renderForm() {
    const { name, latitude, longitude } = this.draft;
    return (
      <form
        id={this.formId}
        class="poi-editor__form"
        onSubmit={e => {
          e.preventDefault();
          this.submit();
        }}
      >
        <ir-validator schema={PoiBaseSchema.shape.name} value={name} valueEvent="text-change input input-change">
          <ir-input label={t('Lcz_Name', { fallback: 'Name' })} value={name} onText-change={(e: CustomEvent<string>) => this.updateDraft({ name: e.detail })}></ir-input>
        </ir-validator>
        <ir-coordinate-fields latitude={latitude} longitude={longitude} onCoordinatesChange={e => this.updateDraft(e.detail)}></ir-coordinate-fields>
        <div class="poi-editor__type">
          <span class="poi-editor__label" aria-hidden="true">
            {t('Lcz_Type', { fallback: 'Type' })}
          </span>
          <ir-validator schema={this.typeSchema} value={hasPoiType(this.draft)} valueEvent="" showErrorMessage>
            <div class="poi-editor__types" role="group" aria-label={t('Lcz_Type', { fallback: 'Type' })}>
              {this.renderType('is_pickup_location', t('Lcz_IsPickupLocation', { fallback: 'Is a pick-up location' }))}
              {this.renderType('is_area', t('Lcz_AreaToIncludeHotels', { fallback: 'Area (to include hotels)' }))}
            </div>
          </ir-validator>
        </div>
      </form>
    );
  }

  render() {
    return (
      <Host data-testid="poi-editor-dialog">
        <ir-dialog
          label={this.isNew ? t('Lcz_NewPointOfInterest', { fallback: 'New POI' }) : t('Lcz_EditFieldAriaLabel', { fallback: 'Edit %1', params: [this.poi?.name ?? ''] })}
          open={!!this.poi}
          lightDismiss={false}
          onIrDialogHide={e => {
            e.stopPropagation();
            this.poiEditorClose.emit();
          }}
        >
          {this.draft && this.renderForm()}
          <div slot="footer" class="ir-dialog__footer">
            <ir-custom-button size="m" data-dialog="close" appearance="filled" variant="neutral">
              {t('Lcz_Cancel', { fallback: 'Cancel' })}
            </ir-custom-button>
            <ir-custom-button size="m" type="submit" form={this.formId} appearance="accent" variant="brand">
              {t('Lcz_Done', { fallback: 'Done' })}
            </ir-custom-button>
          </div>
        </ir-dialog>
      </Host>
    );
  }
}
