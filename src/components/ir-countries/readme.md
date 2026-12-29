# ir-countries



<!-- Auto Generated Below -->


## Properties

| Property   | Attribute  | Description                                                                    | Type     | Default     |
| ---------- | ---------- | ------------------------------------------------------------------------------ | -------- | ----------- |
| `baseurl`  | `baseurl`  | Overrides the default API base URL.                                            | `string` | `undefined` |
| `language` | `language` | Two-letter language code used for translations.                                | `string` | `'en'`      |
| `ticket`   | `ticket`   | Authentication token issued by the PMS backend. Nothing loads until it is set. | `string` | `undefined` |


## Dependencies

### Depends on

- [ir-loading-screen](../ir-loading-screen)
- [ir-page](../ui/ir-page)
- [ir-empty-state](../ir-empty-state)
- [ir-custom-button](../ui/ir-custom-button)
- [ir-countries-table](ir-countries-table)
- [ir-country-editor-drawer](ir-country-editor-drawer)

### Graph
```mermaid
graph TD;
  ir-countries --> ir-loading-screen
  ir-countries --> ir-page
  ir-countries --> ir-empty-state
  ir-countries --> ir-custom-button
  ir-countries --> ir-countries-table
  ir-countries --> ir-country-editor-drawer
  ir-page --> ir-interceptor
  ir-page --> ir-toast
  ir-interceptor --> ir-otp-modal
  ir-otp-modal --> ir-dialog
  ir-otp-modal --> ir-spinner
  ir-otp-modal --> ir-otp
  ir-otp-modal --> ir-custom-button
  ir-toast --> ir-toast-provider
  ir-toast-provider --> ir-toast-item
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
  style ir-countries fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
