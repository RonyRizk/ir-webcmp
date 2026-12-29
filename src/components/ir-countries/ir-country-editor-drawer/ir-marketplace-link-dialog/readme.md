# ir-marketplace-link-dialog



<!-- Auto Generated Below -->


## Overview

Links the country to a marketplace: an existing one, or a new one created from its name.

## Properties

| Property    | Attribute | Description                                    | Type                                | Default |
| ----------- | --------- | ---------------------------------------------- | ----------------------------------- | ------- |
| `available` | --        | Marketplaces the country is not linked to yet. | `{ name?: string; id?: number; }[]` | `[]`    |
| `open`      | `open`    |                                                | `boolean`                           | `false` |


## Events

| Event                    | Description                                                                             | Type                  |
| ------------------------ | --------------------------------------------------------------------------------------- | --------------------- |
| `marketplaceChosen`      | The name of the marketplace to link. Whoever listens decides whether it already exists. | `CustomEvent<string>` |
| `marketplaceDialogClose` |                                                                                         | `CustomEvent<void>`   |


## Dependencies

### Used by

 - [ir-country-editor-drawer](..)

### Depends on

- [ir-dialog](../../../ui/ir-dialog)
- [ir-validator](../../../ui/ir-validator)
- [ir-input](../../../ui/ir-input)
- [ir-custom-button](../../../ui/ir-custom-button)

### Graph
```mermaid
graph TD;
  ir-marketplace-link-dialog --> ir-dialog
  ir-marketplace-link-dialog --> ir-validator
  ir-marketplace-link-dialog --> ir-input
  ir-marketplace-link-dialog --> ir-custom-button
  ir-country-editor-drawer --> ir-marketplace-link-dialog
  style ir-marketplace-link-dialog fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
