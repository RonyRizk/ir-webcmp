# ir-countries-table

<!-- Auto Generated Below -->


## Properties

| Property    | Attribute | Description                                                  | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Default     |
| ----------- | --------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `countries` | --        |                                                              | `{ id?: number; currency?: { code?: string; id?: number; }; phone_prefix?: string; ref?: string; gmt_offset?: number; english_name?: string; abbreviation?: string; level_two_naming?: { code?: string; description?: string; }; cities?: { name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }[]; marketplaces?: { name?: string; id?: number; }[]; }[]` | `[]`        |
| `setup`     | --        | The lists the offset, currency and naming columns pick from. | `CountrySetup`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `undefined` |


## Events

| Event           | Description | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `countryChange` |             | `CustomEvent<CountryChange>`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `editCountry`   |             | `CustomEvent<{ id?: number; currency?: { code?: string; id?: number; }; phone_prefix?: string; ref?: string; gmt_offset?: number; english_name?: string; abbreviation?: string; level_two_naming?: { code?: string; description?: string; }; cities?: { name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }[]; marketplaces?: { name?: string; id?: number; }[]; }>` |


## Dependencies

### Used by

 - [ir-countries](..)

### Depends on

- [ir-editable-cell](../../ui/ir-editable-cell)
- [ir-custom-button](../../ui/ir-custom-button)
- [ir-input](../../ui/ir-input)
- [ir-empty-state](../../ir-empty-state)
- [ir-pagination](../../ir-pagination)

### Graph
```mermaid
graph TD;
  ir-countries-table --> ir-editable-cell
  ir-countries-table --> ir-custom-button
  ir-countries-table --> ir-input
  ir-countries-table --> ir-empty-state
  ir-countries-table --> ir-pagination
  ir-editable-cell --> ir-input
  ir-editable-cell --> ir-date-select
  ir-date-select --> ir-input
  ir-date-select --> ir-air-date-picker
  ir-pagination --> ir-custom-button
  ir-countries --> ir-countries-table
  style ir-countries-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
