# ir-poi-editor-dialog



<!-- Auto Generated Below -->


## Overview

Edits one point of interest of the city draft.

## Properties

| Property | Attribute | Description                                                          | Type                                                                                                                      | Default |
| -------- | --------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------- |
| `isNew`  | `is-new`  |                                                                      | `boolean`                                                                                                                 | `false` |
| `poi`    | --        | The point of interest to edit. The dialog is open while this is set. | `{ name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }` | `null`  |


## Events

| Event            | Description | Type                                                                                                                                   |
| ---------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `poiDone`        |             | `CustomEvent<{ name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }>` |
| `poiEditorClose` |             | `CustomEvent<void>`                                                                                                                    |


## Dependencies

### Used by

 - [ir-city-editor-drawer](..)

### Depends on

- [ir-validator](../../../../ui/ir-validator)
- [ir-input](../../../../ui/ir-input)
- [ir-coordinate-fields](../../../ir-coordinate-fields)
- [ir-dialog](../../../../ui/ir-dialog)
- [ir-custom-button](../../../../ui/ir-custom-button)

### Graph
```mermaid
graph TD;
  ir-poi-editor-dialog --> ir-validator
  ir-poi-editor-dialog --> ir-input
  ir-poi-editor-dialog --> ir-coordinate-fields
  ir-poi-editor-dialog --> ir-dialog
  ir-poi-editor-dialog --> ir-custom-button
  ir-coordinate-fields --> ir-validator
  ir-coordinate-fields --> ir-input
  ir-coordinate-fields --> ir-custom-button
  ir-city-editor-drawer --> ir-poi-editor-dialog
  style ir-poi-editor-dialog fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
