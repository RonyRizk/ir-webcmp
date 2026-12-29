# ir-removal-dialog



<!-- Auto Generated Below -->


## Overview

Asks before anything is removed from a country or city draft.

## Properties

| Property  | Attribute | Description                                                              | Type      | Default |
| --------- | --------- | ------------------------------------------------------------------------ | --------- | ------- |
| `removal` | --        | The removal waiting for an answer. The dialog is open while this is set. | `Removal` | `null`  |


## Events

| Event                | Description | Type                |
| -------------------- | ----------- | ------------------- |
| `removalDialogClose` |             | `CustomEvent<void>` |


## Dependencies

### Used by

 - [ir-city-editor-drawer](../ir-country-editor-drawer/ir-city-editor-drawer)
 - [ir-country-editor-drawer](../ir-country-editor-drawer)

### Depends on

- [ir-dialog](../../ui/ir-dialog)
- [ir-custom-button](../../ui/ir-custom-button)

### Graph
```mermaid
graph TD;
  ir-removal-dialog --> ir-dialog
  ir-removal-dialog --> ir-custom-button
  ir-city-editor-drawer --> ir-removal-dialog
  ir-country-editor-drawer --> ir-removal-dialog
  style ir-removal-dialog fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
