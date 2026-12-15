# ir-rate-parity-alert-filters



<!-- Auto Generated Below -->


## Overview

Filter bar above the table, same structure as ir-city-ledger-folio-filters: edit locally, emit on Search or when a property is picked.

## Properties

| Property     | Attribute | Description                                 | Type                                   | Default                          |
| ------------ | --------- | ------------------------------------------- | -------------------------------------- | -------------------------------- |
| `countries`  | --        | Countries to offer, already sorted.         | `string[]`                             | `[]`                             |
| `filters`    | --        | The filters currently applied to the table. | `{ search: string; country: string; }` | `{ search: '', country: 'all' }` |
| `properties` | --        | Properties to suggest in the search box.    | `RateParityAlertItem[]`                | `[]`                             |


## Events

| Event          | Description                                                                                          | Type                                                |
| -------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `applyFilters` | Emitted when the user presses Search or Enter, picks a suggested property, or clears the search box. | `CustomEvent<{ search: string; country: string; }>` |


## Dependencies

### Used by

 - [ir-rate-parity-alert](..)

### Depends on

- [ir-autocomplete](../../ui/ir-autocomplete)
- [ir-autocomplete-option](../../ui/ir-autocomplete/ir-autocomplete-option)
- [ir-custom-button](../../ui/ir-custom-button)

### Graph
```mermaid
graph TD;
  ir-rate-parity-alert-filters --> ir-autocomplete
  ir-rate-parity-alert-filters --> ir-autocomplete-option
  ir-rate-parity-alert-filters --> ir-custom-button
  ir-autocomplete --> ir-input
  ir-rate-parity-alert --> ir-rate-parity-alert-filters
  style ir-rate-parity-alert-filters fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
