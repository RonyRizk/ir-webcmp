# ir-drawer



<!-- Auto Generated Below -->


## Properties

| Property        | Attribute        | Description                                                                                                                                                                                       | Type                                    | Default     |
| --------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------- |
| `label`         | `label`          | The drawer's label as displayed in the header. You should always include a relevant label, as it is required for proper accessibility. If you need to display HTML, use the `label` slot instead. | `string`                                | `undefined` |
| `lightDismiss`  | `light-dismiss`  | When enabled, the drawer will be closed when the user clicks outside of it.                                                                                                                       | `boolean`                               | `true`      |
| `open`          | `open`           | Indicates whether or not the drawer is open. Toggle this attribute to show and hide the drawer. It goes back to `false` by itself when the user dismisses the drawer.                             | `boolean`                               | `undefined` |
| `placement`     | `placement`      | The direction from which the drawer will open.                                                                                                                                                    | `"bottom" \| "end" \| "start" \| "top"` | `'end'`     |
| `withoutHeader` | `without-header` | Disables the header. This will also remove the default close button.                                                                                                                              | `boolean`                               | `undefined` |


## Events

| Event        | Description                                                                                                                                                                                                                                                                                                                                                                                                                                   | Type                                |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `drawerHide` | Emitted once each time the drawer is requesting to close. Calling event.preventDefault() will prevent the drawer from closing. You can inspect event.detail.source to see which element caused the drawer to close. If the source is the drawer element itself, the user has pressed Escape or the drawer has been closed programmatically. Avoid using this unless closing the drawer will result in destructive behavior such as data loss. | `CustomEvent<{ source: Element; }>` |
| `drawerShow` | Emitted when the drawer opens.                                                                                                                                                                                                                                                                                                                                                                                                                | `CustomEvent<void>`                 |


## Dependencies

### Used by

 - [igl-blocked-date-drawer](../igloo-calendar/igl-blocked-date-drawer)
 - [igl-bulk-operations-drawer](../igloo-calendar/igl-bulk-operations/igl-bulk-operations-drawer)
 - [igl-rate-extender-drawer](../igloo-calendar/igl-rate-extender-drawer)
 - [igl-split-booking-drawer](../igloo-calendar/igl-split-booking-drawer)
 - [ir-agent-editor-drawer](../ir-agents/ir-agent-editor-drawer)
 - [ir-billing-drawer](../ir-billing/ir-billing-drawer)
 - [ir-booking-details-drawer](../ir-booking-details/ir-booking-details-drawer)
 - [ir-booking-editor-drawer](../igloo-calendar/ir-booking-editor/ir-booking-editor-drawer)
 - [ir-booking-pricing-drawer](../ir-booking-details/ir-room/ir-booking-pricing-drawer)
 - [ir-city-editor-drawer](../ir-countries/ir-country-editor-drawer/ir-city-editor-drawer)
 - [ir-city-ledger-transaction-drawer](../ir-city-ledger/ir-city-ledger-folio/ir-city-ledger-transaction-drawer)
 - [ir-clone-rates-drawer](../ir-clone-rates/ir-clone-rates-drawer)
 - [ir-country-editor-drawer](../ir-countries/ir-country-editor-drawer)
 - [ir-events-log-drawer](../ir-booking-details/ir-booking-header/events-log/ir-events-log-drawer)
 - [ir-extra-service-config](../ir-booking-details/ir-extra-services/ir-extra-service-config)
 - [ir-extra-service-editor-drawer](../ir-extra-services-settings/ir-extra-service-editor-drawer)
 - [ir-guest-info-drawer](../ir-guest-info/ir-guest-info-drawer)
 - [ir-hk-archive-drawer](../ir-housekeeping/ir-hk-tasks/ir-hk-archive-drawer)
 - [ir-hk-unassigned-units-drawer](../ir-housekeeping/ir-hk-unassigned-units/ir-hk-unassigned-units-drawer)
 - [ir-hk-user-drawer](../ir-housekeeping/ir-hk-user/ir-hk-user-drawer)
 - [ir-invoice](../ir-invoice)
 - [ir-menu-drawer](../pms-header/ir-menu-drawer)
 - [ir-payment-folio](../ir-booking-details/ir-payment-details/ir-payment-folio)
 - [ir-pickup](../ir-booking-details/ir-pickup)
 - [ir-rate-parity-drawer](../ir-rate-parity-drawer)
 - [ir-reallocation-drawer](../ir-reallocation-drawer)
 - [ir-rectifier-drawer](../ir-rectifier-drawer)
 - [ir-room-guests](../ir-booking-details/ir-room-guests)
 - [ir-test-cmp](../ir-test-cmp)
 - [ir-translations-entry-drawer](../ir-translations-manager/ir-translations-entry-drawer)
 - [ir-user-form-panel-drawer](../ir-user-management/ir-user-form-panel/ir-user-form-panel-drawer)

### Graph
```mermaid
graph TD;
  igl-blocked-date-drawer --> ir-drawer
  igl-bulk-operations-drawer --> ir-drawer
  igl-rate-extender-drawer --> ir-drawer
  igl-split-booking-drawer --> ir-drawer
  ir-agent-editor-drawer --> ir-drawer
  ir-billing-drawer --> ir-drawer
  ir-booking-details-drawer --> ir-drawer
  ir-booking-editor-drawer --> ir-drawer
  ir-booking-pricing-drawer --> ir-drawer
  ir-city-editor-drawer --> ir-drawer
  ir-city-ledger-transaction-drawer --> ir-drawer
  ir-clone-rates-drawer --> ir-drawer
  ir-country-editor-drawer --> ir-drawer
  ir-events-log-drawer --> ir-drawer
  ir-extra-service-config --> ir-drawer
  ir-extra-service-editor-drawer --> ir-drawer
  ir-guest-info-drawer --> ir-drawer
  ir-hk-archive-drawer --> ir-drawer
  ir-hk-unassigned-units-drawer --> ir-drawer
  ir-hk-user-drawer --> ir-drawer
  ir-invoice --> ir-drawer
  ir-menu-drawer --> ir-drawer
  ir-payment-folio --> ir-drawer
  ir-pickup --> ir-drawer
  ir-rate-parity-drawer --> ir-drawer
  ir-reallocation-drawer --> ir-drawer
  ir-rectifier-drawer --> ir-drawer
  ir-room-guests --> ir-drawer
  ir-test-cmp --> ir-drawer
  ir-translations-entry-drawer --> ir-drawer
  ir-user-form-panel-drawer --> ir-drawer
  style ir-drawer fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
