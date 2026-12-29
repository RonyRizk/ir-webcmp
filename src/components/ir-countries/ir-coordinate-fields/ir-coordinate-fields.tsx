import { Component, Event, EventEmitter, Host, Prop, State, h } from '@stencil/core';
import { v4 } from 'uuid';
import { PoiBaseSchema } from '@/services/countries';
import { t } from '@/services/locale/t';
import { getGoogleMapsUrl, isLink, parseCoordinate, parseCoordinates } from '../coordinate';

type Axis = 'latitude' | 'longitude';
export type CoordinatesChange = Partial<Record<Axis, number | null>>;

/** Latitude and longitude inputs with a link to the spot on Google Maps, shared by the city and point of interest forms. */
@Component({
  tag: 'ir-coordinate-fields',
  styleUrl: 'ir-coordinate-fields.css',
  scoped: true,
})
export class IrCoordinateFields {
  @Prop() latitude: number | null;
  @Prop() longitude: number | null;

  /**
   * The coordinates exactly as typed. Kept apart from the numbers because those drop what is
   * still being typed: "26.", on the way to "26.9", would be written back as "26".
   */
  @State() text: Record<Axis, string> = { latitude: '', longitude: '' };

  /** Whether the last text pasted was a link without coordinates in it. */
  @State() isLinkRefused: boolean = false;

  /** Carries only what changed: one axis, or both from a link. Null when the text is not a number. */
  @Event() coordinatesChange: EventEmitter<CoordinatesChange>;

  private mapButtonId = `map-button__id-${v4()}`;

  componentWillLoad() {
    this.text = { latitude: this.latitude?.toString() ?? '', longitude: this.longitude?.toString() ?? '' };
  }

  /** A Google Maps link pasted in either input fills both. Any other text is pasted as usual. */
  private handlePaste = (event: ClipboardEvent) => {
    const pasted = event.clipboardData?.getData('text') ?? '';
    const coordinates = parseCoordinates(pasted);
    this.isLinkRefused = !coordinates && isLink(pasted);
    if (coordinates || this.isLinkRefused) event.preventDefault();
    if (!coordinates) return;
    this.text = { latitude: coordinates.latitude.toString(), longitude: coordinates.longitude.toString() };
    this.coordinatesChange.emit(coordinates);
  };

  private renderField(axis: Axis, label: string) {
    return (
      <ir-validator schema={PoiBaseSchema.shape[axis]} value={this[axis]} valueEvent="">
        <ir-input
          label={label}
          inputmode="decimal"
          value={this.text[axis]}
          onText-change={(e: CustomEvent<string>) => {
            this.isLinkRefused = false;
            this.text = { ...this.text, [axis]: e.detail };
            this.coordinatesChange.emit({ [axis]: parseCoordinate(e.detail) });
          }}
        ></ir-input>
      </ir-validator>
    );
  }

  private renderMapButton() {
    const label = t('Lcz_ViewOnGoogleMaps', { fallback: 'View on Google Maps' });
    const url = getGoogleMapsUrl(this);
    return [
      // Its show and hide events would reach the drawer around it, which takes them for its own.
      <wa-tooltip for={this.mapButtonId} onwa-show={e => e.stopPropagation()} onwa-hide={e => e.stopPropagation()}>
        {label}
      </wa-tooltip>,
      <ir-custom-button
        id={this.mapButtonId}
        class="map-button"
        variant="neutral"
        appearance="outlined"
        disabled={!url}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="view-on-google-maps"
      >
        <wa-icon name="map-location-dot" label={label}></wa-icon>
      </ir-custom-button>,
    ];
  }

  render() {
    return (
      <Host onPaste={this.handlePaste}>
        {this.renderField('latitude', t('Lcz_Latitude', { fallback: 'Latitude' }))}
        {this.renderField('longitude', t('Lcz_Longitude', { fallback: 'Longitude' }))}
        {this.renderMapButton()}
        <p class={{ 'hint': true, 'hint--error': this.isLinkRefused }} role="status">
          {this.isLinkRefused
            ? t('Lcz_LinkWithoutCoordinates', { fallback: 'This link has no coordinates in it. Open it, then copy the full address from your browser.' })
            : t('Lcz_PasteGoogleMapsLink', { fallback: 'You can paste a Google Maps link in either field.' })}
        </p>
      </Host>
    );
  }
}
