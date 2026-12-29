# ir-country-editor-drawer



<!-- Auto Generated Below -->


## Overview

The country editor. Owns the draft: nothing reaches the page until Save succeeds.

## Properties

| Property    | Attribute | Description                                                  | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Default     |
| ----------- | --------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `countries` | --        | Every saved country, to show which ones share a marketplace. | `{ id?: number; currency?: { code?: string; id?: number; }; phone_prefix?: string; ref?: string; gmt_offset?: number; english_name?: string; abbreviation?: string; level_two_naming?: { code?: string; description?: string; }; cities?: { name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }[]; marketplaces?: { name?: string; id?: number; }[]; }[]` | `[]`        |
| `country`   | --        | The country to edit. Leave empty to create one.              | `{ id?: number; currency?: { code?: string; id?: number; }; phone_prefix?: string; ref?: string; gmt_offset?: number; english_name?: string; abbreviation?: string; level_two_naming?: { code?: string; description?: string; }; cities?: { name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }[]; marketplaces?: { name?: string; id?: number; }[]; }`   | `null`      |
| `open`      | `open`    |                                                              | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `false`     |
| `setup`     | --        |                                                              | `CountrySetup`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `undefined` |


## Events

| Event                | Description                                                                                     | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `countryEditorClose` |                                                                                                 | `CustomEvent<void>`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `countrySaved`       | The country as saved, or null when it has to be read again: see `CountriesService.saveCountry`. | `CustomEvent<{ id?: number; currency?: { code?: string; id?: number; }; phone_prefix?: string; ref?: string; gmt_offset?: number; english_name?: string; abbreviation?: string; level_two_naming?: { code?: string; description?: string; }; cities?: { name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }[]; marketplaces?: { name?: string; id?: number; }[]; }>` |


## Dependencies

### Used by

 - [ir-countries](..)

### Depends on

- [ir-drawer](../../ir-drawer)
- [ir-country-editor-form](ir-country-editor-form)
- [ir-country-cities-table](ir-country-cities-table)
- [ir-country-marketplaces-table](ir-country-marketplaces-table)
- [ir-custom-button](../../ui/ir-custom-button)
- [ir-city-editor-drawer](ir-city-editor-drawer)
- [ir-marketplace-link-dialog](ir-marketplace-link-dialog)
- [ir-removal-dialog](../ir-removal-dialog)

### Graph
```mermaid
graph TD;
  ir-country-editor-drawer --> ir-drawer
  ir-country-editor-drawer --> ir-country-editor-form
  ir-country-editor-drawer --> ir-country-cities-table
  ir-country-editor-drawer --> ir-country-marketplaces-table
  ir-country-editor-drawer --> ir-custom-button
  ir-country-editor-drawer --> ir-city-editor-drawer
  ir-country-editor-drawer --> ir-marketplace-link-dialog
  ir-country-editor-drawer --> ir-removal-dialog
  ir-country-editor-form --> ir-validator
  ir-country-editor-form --> ir-input
  ir-country-cities-table --> ir-editable-cell
  ir-country-cities-table --> ir-custom-button
  ir-country-cities-table --> ir-input
  ir-country-cities-table --> ir-empty-state
  ir-country-cities-table --> ir-pagination
  ir-editable-cell --> ir-input
  ir-editable-cell --> ir-date-select
  ir-date-select --> ir-input
  ir-date-select --> ir-air-date-picker
  ir-pagination --> ir-custom-button
  ir-country-marketplaces-table --> ir-editable-cell
  ir-country-marketplaces-table --> ir-custom-button
  ir-country-marketplaces-table --> ir-input
  ir-country-marketplaces-table --> ir-empty-state
  ir-country-marketplaces-table --> ir-pagination
  ir-city-editor-drawer --> ir-validator
  ir-city-editor-drawer --> ir-input
  ir-city-editor-drawer --> ir-coordinate-fields
  ir-city-editor-drawer --> ir-drawer
  ir-city-editor-drawer --> ir-city-pois-table
  ir-city-editor-drawer --> ir-custom-button
  ir-city-editor-drawer --> ir-poi-editor-dialog
  ir-city-editor-drawer --> ir-removal-dialog
  ir-coordinate-fields --> ir-validator
  ir-coordinate-fields --> ir-input
  ir-coordinate-fields --> ir-custom-button
  ir-city-pois-table --> ir-editable-cell
  ir-city-pois-table --> ir-custom-button
  ir-city-pois-table --> ir-input
  ir-city-pois-table --> ir-empty-state
  ir-city-pois-table --> ir-pagination
  ir-poi-editor-dialog --> ir-validator
  ir-poi-editor-dialog --> ir-input
  ir-poi-editor-dialog --> ir-coordinate-fields
  ir-poi-editor-dialog --> ir-dialog
  ir-poi-editor-dialog --> ir-custom-button
  ir-removal-dialog --> ir-dialog
  ir-removal-dialog --> ir-custom-button
  ir-marketplace-link-dialog --> ir-dialog
  ir-marketplace-link-dialog --> ir-validator
  ir-marketplace-link-dialog --> ir-input
  ir-marketplace-link-dialog --> ir-custom-button
  ir-countries --> ir-country-editor-drawer
  style ir-country-editor-drawer fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
