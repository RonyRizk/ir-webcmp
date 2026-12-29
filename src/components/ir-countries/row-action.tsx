import { FunctionalComponent, h } from '@stencil/core';
import { t } from '@/services/locale/t';
import type { Poi } from '@/services/countries';
import { getGoogleMapsUrl } from './coordinate';

interface RowActionProps {
  icon: 'edit' | 'trash-can';
  /** Accessible name, e.g. "Edit Beirut". */
  label: string;
  onAction: () => void;
}

/** Icon button used in the rows of the countries tables. Styled by `searchable-table.css`. */
export const RowAction: FunctionalComponent<RowActionProps> = ({ icon, label, onAction }) => (
  <ir-custom-button class={{ 'row-action': true, 'row-action--danger': icon === 'trash-can', 'pressable': true }} appearance="plain" variant="neutral" onClickHandler={onAction}>
    <wa-icon name={icon} label={label}></wa-icon>
  </ir-custom-button>
);

/** Opens the coordinates of a row in Google Maps, in a new tab. */
export const MapAction: FunctionalComponent<{ place: Pick<Poi, 'name' | 'latitude' | 'longitude'> }> = ({ place }) => {
  const url = getGoogleMapsUrl(place);
  return (
    <ir-custom-button class="row-action pressable" appearance="plain" variant="neutral" disabled={!url} href={url} target="_blank" rel="noopener noreferrer">
      <wa-icon name="map-location-dot" label={t('Lcz_ViewNamedOnGoogleMaps', { fallback: 'View %1 on Google Maps', params: [place.name] })}></wa-icon>
    </ir-custom-button>
  );
};

/** Labelled button that adds a row to a table. */
export const AddAction: FunctionalComponent<{ label: string; onAction: () => void }> = ({ label, onAction }) => (
  <ir-custom-button class="pressable" appearance="outlined" variant="neutral" onClickHandler={onAction}>
    <wa-icon name="plus" slot="start"></wa-icon>
    {label}
  </ir-custom-button>
);
