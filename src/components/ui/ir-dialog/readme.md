# ir-dialog



<!-- Auto Generated Below -->


## Properties

| Property        | Attribute        | Description                                                                                                                                                                                     | Type      | Default     |
| --------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------- |
| `label`         | `label`          | The dialog's label as displayed in the header. You should always include a relevant label, as it is required for proper accessibility. If you need to display HTML, use the label slot instead. | `string`  | `undefined` |
| `lightDismiss`  | `light-dismiss`  | When enabled, the dialog will be closed when the user clicks outside of it.                                                                                                                     | `boolean` | `true`      |
| `open`          | `open`           | Indicates whether or not the dialog is open. Toggle this attribute to show and hide the dialog. It goes back to `false` by itself when the user dismisses the dialog.                           | `boolean` | `undefined` |
| `withoutHeader` | `without-header` | Disables the header. This will also remove the default close button.                                                                                                                            | `boolean` | `undefined` |


## Events

| Event               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                  | Type                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `irDialogAfterHide` | Emitted after the dialog closes and all animations are complete.                                                                                                                                                                                                                                                                                                                                                                             | `CustomEvent<void>`                 |
| `irDialogAfterShow` | Emitted after the dialog opens and all animations are complete.                                                                                                                                                                                                                                                                                                                                                                              | `CustomEvent<void>`                 |
| `irDialogHide`      | Emitted once each time the dialog is requested to close. Calling event.preventDefault() will prevent the dialog from closing. You can inspect event.detail.source to see which element caused the dialog to close. If the source is the dialog element itself, the user has pressed Escape or the dialog has been closed programmatically. Avoid using this unless closing the dialog will result in destructive behavior such as data loss. | `CustomEvent<{ source: Element; }>` |
| `irDialogShow`      | Emitted when the dialog opens.                                                                                                                                                                                                                                                                                                                                                                                                               | `CustomEvent<void>`                 |


## Methods

### `closeModal() => Promise<void>`



#### Returns

Type: `Promise<void>`



### `openModal() => Promise<void>`



#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [igl-booking-event](../../igloo-calendar/igl-booking-event)
 - [igl-hk-issues-dialog](../../igloo-calendar/igl-cal-body/igl-hk-issues-dialog)
 - [igl-housekeeping-dialog](../../igloo-calendar/igl-cal-body/igl-housekeeping-dialog)
 - [igl-reallocation-dialog](../../igloo-calendar/igl-reallocation-dialog)
 - [ir-agents](../../ir-agents)
 - [ir-arrival-time-dialog](../../ir-booking-details/ir-arrival-time-dialog/ir-arrival-time-dialog)
 - [ir-assignment-toggle-dialog](../../ir-booking-details/ir-assignment-toggle-dialog)
 - [ir-booking-city-ledger](../../ir-booking-details/ir-booking-city-ledger)
 - [ir-booking-company-dialog](../../ir-booking-company-dialog)
 - [ir-booking-details](../../ir-booking-details)
 - [ir-booking-extra-note](../../ir-booking-details/ir-booking-extra-note)
 - [ir-booking-header](../../ir-booking-details/ir-booking-header)
 - [ir-booking-listing-table](../../ir-booking-listing/ir-booking-listing-table)
 - [ir-booking-source-editor-dialog](../../ir-booking-details/ir-booking-source-editor-dialog)
 - [ir-checkout-dialog](../../ir-checkout-dialog)
 - [ir-city-ledger-folio](../../ir-city-ledger/ir-city-ledger-folio)
 - [ir-cl-invoice-dialog](../../ir-city-ledger/ir-cl-invoice-dialog)
 - [ir-clone-rates-review](../../ir-clone-rates/ir-clone-rates-review)
 - [ir-departure-time-dialog](../../ir-booking-details/ir-room/ir-departure-time-dialog)
 - [ir-extra-service](../../ir-booking-details/ir-extra-services/ir-extra-service)
 - [ir-fd-confirm-dialog](../../ir-city-ledger/ir-city-ledger-fiscal-documents/ir-city-ledger-fiscal-documents-table/ir-fd-confirm-dialog)
 - [ir-ghs-onboarding](../../ir-ghs-onboarding)
 - [ir-hb-preference-dialog](../../ir-booking-details/ir-room/ir-hb-preference-dialog)
 - [ir-hk-delete-dialog](../../ir-housekeeping/ir-hk-delete-dialog)
 - [ir-hk-operations-card](../../ir-housekeeping/ir-hk-operations-card)
 - [ir-hk-staff-tasks](../../ir-housekeeping/ir-hk-staff-tasks)
 - [ir-hk-tasks](../../ir-housekeeping/ir-hk-tasks)
 - [ir-hold-transaction-dialog](../../ir-city-ledger/ir-city-ledger-folio/ir-city-ledger-folio-table/ir-hold-transaction-dialog)
 - [ir-marketplace-link-dialog](../../ir-countries/ir-country-editor-drawer/ir-marketplace-link-dialog)
 - [ir-otp-modal](../../ir-otp-modal)
 - [ir-payment-details](../../ir-booking-details/ir-payment-details)
 - [ir-poi-editor-dialog](../../ir-countries/ir-country-editor-drawer/ir-city-editor-drawer/ir-poi-editor-dialog)
 - [ir-preview-screen-dialog](../../ir-preview-screen-dialog)
 - [ir-property-switcher](../../pms-header/ir-property-switcher)
 - [ir-rate-parity-banner](../../ir-rate-parity-banner)
 - [ir-removal-dialog](../../ir-countries/ir-removal-dialog)
 - [ir-room](../../ir-booking-details/ir-room)
 - [ir-tasks-table](../../ir-housekeeping/ir-hk-tasks/ir-tasks-table)
 - [ir-test-cmp](../../ir-test-cmp)
 - [ir-translatable-textarea](../ir-translatable-textarea)
 - [ir-translations-language-dialog](../../ir-translations-manager/ir-translations-language-dialog)
 - [ir-translations-manager](../../ir-translations-manager)
 - [ir-translations-move-dialog](../../ir-translations-manager/ir-translations-move-dialog)
 - [ir-translations-settings-dialog](../../ir-translations-manager/ir-translations-settings-dialog)
 - [ir-translations-sync-dialog](../../ir-translations-manager/ir-translations-sync-dialog)
 - [ir-translations-table-dialog](../../ir-translations-manager/ir-translations-table-dialog)
 - [ir-user-management-table](../../ir-user-management/ir-user-management-table)
 - [ir-void-document-dialog](../../ir-booking-details/ir-void-document-dialog)

### Graph
```mermaid
graph TD;
  igl-booking-event --> ir-dialog
  igl-hk-issues-dialog --> ir-dialog
  igl-housekeeping-dialog --> ir-dialog
  igl-reallocation-dialog --> ir-dialog
  ir-agents --> ir-dialog
  ir-arrival-time-dialog --> ir-dialog
  ir-assignment-toggle-dialog --> ir-dialog
  ir-booking-city-ledger --> ir-dialog
  ir-booking-company-dialog --> ir-dialog
  ir-booking-details --> ir-dialog
  ir-booking-extra-note --> ir-dialog
  ir-booking-header --> ir-dialog
  ir-booking-listing-table --> ir-dialog
  ir-booking-source-editor-dialog --> ir-dialog
  ir-checkout-dialog --> ir-dialog
  ir-city-ledger-folio --> ir-dialog
  ir-cl-invoice-dialog --> ir-dialog
  ir-clone-rates-review --> ir-dialog
  ir-departure-time-dialog --> ir-dialog
  ir-extra-service --> ir-dialog
  ir-fd-confirm-dialog --> ir-dialog
  ir-ghs-onboarding --> ir-dialog
  ir-hb-preference-dialog --> ir-dialog
  ir-hk-delete-dialog --> ir-dialog
  ir-hk-operations-card --> ir-dialog
  ir-hk-staff-tasks --> ir-dialog
  ir-hk-tasks --> ir-dialog
  ir-hold-transaction-dialog --> ir-dialog
  ir-marketplace-link-dialog --> ir-dialog
  ir-otp-modal --> ir-dialog
  ir-payment-details --> ir-dialog
  ir-poi-editor-dialog --> ir-dialog
  ir-preview-screen-dialog --> ir-dialog
  ir-property-switcher --> ir-dialog
  ir-rate-parity-banner --> ir-dialog
  ir-removal-dialog --> ir-dialog
  ir-room --> ir-dialog
  ir-tasks-table --> ir-dialog
  ir-test-cmp --> ir-dialog
  ir-translatable-textarea --> ir-dialog
  ir-translations-language-dialog --> ir-dialog
  ir-translations-manager --> ir-dialog
  ir-translations-move-dialog --> ir-dialog
  ir-translations-settings-dialog --> ir-dialog
  ir-translations-sync-dialog --> ir-dialog
  ir-translations-table-dialog --> ir-dialog
  ir-user-management-table --> ir-dialog
  ir-void-document-dialog --> ir-dialog
  style ir-dialog fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
