# ir-city-editor-drawer



<!-- Auto Generated Below -->


## Overview

Edits one city of the country draft. Hands the result back on Done; the country's Save persists it.

## Properties

| Property           | Attribute            | Description                                             | Type                                                                                                                                                                                                                                                | Default     |
| ------------------ | -------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `city`             | --                   | The city to edit. The drawer is open while this is set. | `{ name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }` | `null`      |
| `countryGmtOffset` | `country-gmt-offset` |                                                         | `number`                                                                                                                                                                                                                                            | `undefined` |
| `gmtOffsets`       | --                   | The offsets a city can have of its own.                 | `number[]`                                                                                                                                                                                                                                          | `[]`        |
| `isNew`            | `is-new`             |                                                         | `boolean`                                                                                                                                                                                                                                           | `false`     |


## Events

| Event             | Description | Type                                                                                                                                                                                                                                                             |
| ----------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cityDone`        |             | `CustomEvent<{ name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }>` |
| `cityEditorClose` |             | `CustomEvent<void>`                                                                                                                                                                                                                                              |


## Dependencies

### Used by

 - [ir-country-editor-drawer](..)

### Depends on

- [ir-validator](../../../ui/ir-validator)
- [ir-input](../../../ui/ir-input)
- [ir-coordinate-fields](../../ir-coordinate-fields)
- [ir-drawer](../../../ir-drawer)
- [ir-city-pois-table](ir-city-pois-table)
- [ir-custom-button](../../../ui/ir-custom-button)
- [ir-poi-editor-dialog](ir-poi-editor-dialog)
- [ir-removal-dialog](../../ir-removal-dialog)

### Graph
```mermaid
graph TD;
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
  ir-editable-cell --> ir-input
  ir-editable-cell --> ir-date-select
  ir-date-select --> ir-input
  ir-date-select --> ir-air-date-picker
  ir-pagination --> ir-custom-button
  ir-poi-editor-dialog --> ir-validator
  ir-poi-editor-dialog --> ir-input
  ir-poi-editor-dialog --> ir-coordinate-fields
  ir-poi-editor-dialog --> ir-dialog
  ir-poi-editor-dialog --> ir-custom-button
  ir-removal-dialog --> ir-dialog
  ir-removal-dialog --> ir-custom-button
  ir-country-editor-drawer --> ir-city-editor-drawer
  style ir-city-editor-drawer fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
