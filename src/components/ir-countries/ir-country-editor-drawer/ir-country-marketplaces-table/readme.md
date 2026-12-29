# ir-country-marketplaces-table



<!-- Auto Generated Below -->


## Properties

| Property            | Attribute | Description                                                                         | Type                                | Default |
| ------------------- | --------- | ----------------------------------------------------------------------------------- | ----------------------------------- | ------- |
| `marketplaces`      | --        |                                                                                     | `LinkedMarketplace[]`               | `[]`    |
| `savedMarketplaces` | --        | Every saved marketplace, linked or not. Their names cannot be given to another one. | `{ name?: string; id?: number; }[]` | `[]`    |


## Events

| Event               | Description                                | Type                                           |
| ------------------- | ------------------------------------------ | ---------------------------------------------- |
| `linkMarketplace`   |                                            | `CustomEvent<void>`                            |
| `marketplaceChange` | A marketplace renamed in the table itself. | `CustomEvent<{ name?: string; id?: number; }>` |
| `unlinkMarketplace` |                                            | `CustomEvent<{ name?: string; id?: number; }>` |


## Dependencies

### Used by

 - [ir-country-editor-drawer](..)

### Depends on

- [ir-editable-cell](../../../ui/ir-editable-cell)
- [ir-custom-button](../../../ui/ir-custom-button)
- [ir-input](../../../ui/ir-input)
- [ir-empty-state](../../../ir-empty-state)
- [ir-pagination](../../../ir-pagination)

### Graph
```mermaid
graph TD;
  ir-country-marketplaces-table --> ir-editable-cell
  ir-country-marketplaces-table --> ir-custom-button
  ir-country-marketplaces-table --> ir-input
  ir-country-marketplaces-table --> ir-empty-state
  ir-country-marketplaces-table --> ir-pagination
  ir-editable-cell --> ir-input
  ir-editable-cell --> ir-date-select
  ir-date-select --> ir-input
  ir-date-select --> ir-air-date-picker
  ir-pagination --> ir-custom-button
  ir-country-editor-drawer --> ir-country-marketplaces-table
  style ir-country-marketplaces-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
