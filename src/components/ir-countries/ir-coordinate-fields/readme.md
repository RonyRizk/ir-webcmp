# ir-coordinate-fields

<!-- Auto Generated Below -->


## Overview

Latitude and longitude inputs with a link to the spot on Google Maps, shared by the city and point of interest forms.

## Properties

| Property    | Attribute   | Description | Type     | Default     |
| ----------- | ----------- | ----------- | -------- | ----------- |
| `latitude`  | `latitude`  |             | `number` | `undefined` |
| `longitude` | `longitude` |             | `number` | `undefined` |


## Events

| Event               | Description                                                                                   | Type                                               |
| ------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `coordinatesChange` | Carries only what changed: one axis, or both from a link. Null when the text is not a number. | `CustomEvent<"latitude" \| "longitude" \| number>` |


## Dependencies

### Used by

 - [ir-city-editor-drawer](../ir-country-editor-drawer/ir-city-editor-drawer)
 - [ir-poi-editor-dialog](../ir-country-editor-drawer/ir-city-editor-drawer/ir-poi-editor-dialog)

### Depends on

- [ir-validator](../../ui/ir-validator)
- [ir-input](../../ui/ir-input)
- [ir-custom-button](../../ui/ir-custom-button)

### Graph
```mermaid
graph TD;
  ir-coordinate-fields --> ir-validator
  ir-coordinate-fields --> ir-input
  ir-coordinate-fields --> ir-custom-button
  ir-city-editor-drawer --> ir-coordinate-fields
  ir-poi-editor-dialog --> ir-coordinate-fields
  style ir-coordinate-fields fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
