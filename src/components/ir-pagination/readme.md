# ir-pagination



<!-- Auto Generated Below -->


## Properties

| Property              | Attribute                | Description                                                                                                                                                                                                                                                                                                                                 | Type              | Default              |
| --------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | -------------------- |
| `allowPageSizeChange` | `allow-page-size-change` | Enables a dropdown for changing the number of items displayed per page.  When set to `true`, users can select a page size from the `pageSizes` array.  **Note:** This prop requires the `pageSizes` prop to be defined with one or more numeric values. If `pageSizes` is empty or undefined, the page size selector will not be displayed. | `boolean`         | `undefined`          |
| `currentPage`         | `current-page`           | Current active page number (1-based)                                                                                                                                                                                                                                                                                                        | `number`          | `1`                  |
| `disabled`            | `disabled`               | Whether the pagination is disabled                                                                                                                                                                                                                                                                                                          | `boolean`         | `false`              |
| `pageSize`            | `page-size`              | Page size for calculations                                                                                                                                                                                                                                                                                                                  | `number`          | `10`                 |
| `pageSizes`           | --                       | List of all page size                                                                                                                                                                                                                                                                                                                       | `number[]`        | `undefined`          |
| `pages`               | `pages`                  | Total number of pages available                                                                                                                                                                                                                                                                                                             | `number`          | `0`                  |
| `recordLabel`         | `record-label`           | Label for the record type (e.g., 'items', 'tasks', 'records')                                                                                                                                                                                                                                                                               | `string`          | `''`                 |
| `showTotalRecords`    | `show-total-records`     | Whether to show total records count                                                                                                                                                                                                                                                                                                         | `boolean`         | `true`               |
| `showing`             | --                       | Range of items currently being displayed                                                                                                                                                                                                                                                                                                    | `PaginationRange` | `{ from: 0, to: 0 }` |
| `total`               | `total`                  | Total number of records/items                                                                                                                                                                                                                                                                                                               | `number`          | `0`                  |


## Events

| Event            | Description                                 | Type                                 |
| ---------------- | ------------------------------------------- | ------------------------------------ |
| `firstPage`      | Emitted when the first page is requested    | `CustomEvent<PaginationChangeEvent>` |
| `lastPage`       | Emitted when the last page is requested     | `CustomEvent<PaginationChangeEvent>` |
| `nextPage`       | Emitted when the next page is requested     | `CustomEvent<PaginationChangeEvent>` |
| `pageChange`     | Emitted when the current page changes       | `CustomEvent<PaginationChangeEvent>` |
| `pageSizeChange` | Emitted when the page size changes          | `CustomEvent<PaginationChangeEvent>` |
| `previousPage`   | Emitted when the previous page is requested | `CustomEvent<PaginationChangeEvent>` |


## Dependencies

### Used by

 - [ir-arrivals-table](../ir-arrivals/ir-arrivals-table)
 - [ir-booking-listing-table](../ir-booking-listing/ir-booking-listing-table)
 - [ir-city-ledger-folio-table](../ir-city-ledger/ir-city-ledger-folio/ir-city-ledger-folio-table)
 - [ir-city-pois-table](../ir-countries/ir-country-editor-drawer/ir-city-editor-drawer/ir-city-pois-table)
 - [ir-countries-table](../ir-countries/ir-countries-table)
 - [ir-country-cities-table](../ir-countries/ir-country-editor-drawer/ir-country-cities-table)
 - [ir-country-marketplaces-table](../ir-countries/ir-country-editor-drawer/ir-country-marketplaces-table)
 - [ir-departures-table](../ir-departures/ir-departures-table)
 - [ir-dp-report-table](../ir-dp-report/ir-dp-report-table)
 - [ir-fiscal-documents-table](../ir-fiscal-documents/ir-fiscal-documents-table)
 - [ir-tasks-table-pagination](../ir-housekeeping/ir-hk-tasks/ir-tasks-table/ir-tasks-table-pagination)
 - [ir-unvoiced-bookings-table](../ir-uninvoiced-bookings/ir-unvoiced-bookings-table)

### Depends on

- [ir-custom-button](../ui/ir-custom-button)

### Graph
```mermaid
graph TD;
  ir-pagination --> ir-custom-button
  ir-arrivals-table --> ir-pagination
  ir-booking-listing-table --> ir-pagination
  ir-city-ledger-folio-table --> ir-pagination
  ir-city-pois-table --> ir-pagination
  ir-countries-table --> ir-pagination
  ir-country-cities-table --> ir-pagination
  ir-country-marketplaces-table --> ir-pagination
  ir-departures-table --> ir-pagination
  ir-dp-report-table --> ir-pagination
  ir-fiscal-documents-table --> ir-pagination
  ir-tasks-table-pagination --> ir-pagination
  ir-unvoiced-bookings-table --> ir-pagination
  style ir-pagination fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
