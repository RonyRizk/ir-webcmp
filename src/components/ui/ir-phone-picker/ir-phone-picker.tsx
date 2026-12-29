import { AttachInternals, Component, Element, Event, EventEmitter, Host, Method, Prop, State, Watch, h } from '@stencil/core';
import type WaInput from '@awesome.me/webawesome/dist/components/input/input';
import type { ICountry } from '@/models/IBooking';
import { t } from '@/services/locale/t';
import { NativeWaInput } from '../ir-input/ir-input';
import { cleanPhoneText, createDialIndex, isInternational, parsePhoneNumber, type DialIndex, type PhoneNumber } from './phone-number';

export interface PhonePickerChangeDetail {
  /** The full number in E.164 form, such as `+9613123456`. */
  value: string;
  /** Missing while the typed dial code is unfinished or unknown. */
  country?: ICountry;
  /** The country's dial code as the backend writes it, such as `+961`. */
  dialCode: string;
  /** Digits after the dial code. */
  nationalNumber: string;
  /** The country is known and the length is one a phone number can have. */
  isPossible: boolean;
}

/**
 * A phone number field that finds the country by itself: type or paste a full number and the flag follows.
 *
 * Works in a native `<form>` (value, validation, reset, disabled fieldsets) and inside `ir-validator` with
 * `value-event="phone-change"`. Style it by part, or by state: `:state(open)`, `:state(filled)`, `:state(invalid)`.
 *
 * @slot label - Replaces the `label` text.
 * @slot hint - Replaces the `hint` text.
 * @slot end - Content after the number, such as a call button.
 *
 * @part base - The bordered field.
 * @part label - The label.
 * @part hint - The help text.
 * @part input - The number input.
 * @part trigger - The button that opens the country list.
 * @part flag - The flag in the button.
 * @part dial-code - The dial code in the button.
 * @part search - The search field of the country list.
 * @part listbox - The scrolling list of countries.
 * @part option - One country.
 * @part empty - The message shown when no country matches.
 */
@Component({
  tag: 'ir-phone-picker',
  styleUrl: 'ir-phone-picker.css',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class IrPhonePicker {
  @Element() el: HTMLIrPhonePickerElement;
  @AttachInternals() internals: ElementInternals;

  /** The countries to choose from. */
  @Prop() countries: ICountry[] = [];
  /** The full number in E.164 form. A local number is accepted too, and is read in `countryCode`. */
  @Prop({ mutable: true }) value: string = '';
  /** ISO code of the selected country. Follows the number as it is typed. */
  @Prop({ mutable: true, reflect: true }) countryCode?: string;
  /** Visible label. */
  @Prop() label?: string;
  /** Help text under the field. */
  @Prop() hint?: string;
  /** Text shown while the field is empty. */
  @Prop() placeholder?: string;
  /** The field's size. */
  @Prop({ reflect: true }) size: NativeWaInput['size'] = 's';

  /** The name the number is submitted under. */
  @Prop({ reflect: true }) name?: string;
  /** Whether a form needs this number before it can be submitted. */
  @Prop({ reflect: true }) required: boolean = false;
  /** Whether the field is disabled. */
  @Prop({ reflect: true }) disabled: boolean = false;

  /** What the field shows: the local number, or everything typed while it starts with a dial code. */
  @State() private text = '';
  @State() private phone: PhoneNumber = { nationalNumber: '', value: '', isPossible: false };
  @State() private open = false;
  /** Set by a disabled `<fieldset>` around the field. */
  @State() private formDisabled = false;
  /** Mirrors the host's `aria-invalid`, which `ir-validator` sets. */
  @State() private invalid = false;
  /** Read out when the country is found in the number, since the change happens outside the focused field. */
  @State() private announcement = '';

  /** Fires each time the user changes the number or its country. */
  @Event({ eventName: 'phone-change' }) phoneChange: EventEmitter<PhonePickerChangeDetail>;
  /** Fires when the country changes, picked from the list or found in the number. */
  @Event({ eventName: 'phone-country-change' }) phoneCountryChange: EventEmitter<PhonePickerChangeDetail>;

  /** Fires when the country list opens. */
  @Event({ eventName: 'phone-list-open' }) phoneListOpen: EventEmitter<void>;
  /** Fires when the country list closes. */
  @Event({ eventName: 'phone-list-close' }) phoneListClose: EventEmitter<void>;

  private index: DialIndex;
  /** The last known country. A number typed without a dial code belongs to it. */
  private lastCountry?: ICountry;
  private field?: WaInput;
  private trigger?: HTMLButtonElement;
  /** What a form reset goes back to. */
  private initial: { value: string; countryCode?: string };

  componentWillLoad() {
    this.initial = { value: this.value, countryCode: this.countryCode };
    this.handleAriaInvalidChange(this.el.getAttribute('aria-invalid'));
    this.index = createDialIndex(this.countries);
    this.load();
  }

  componentDidLoad() {
    // Again, now that there is a field for the browser to point its message at.
    this.syncForm();
  }

  async componentDidRender() {
    // wa-input does not pass this on, and a screen reader only sees the input inside it.
    const { field } = this;
    await field?.updateComplete;
    field?.input?.setAttribute('aria-invalid', String(this.invalid));
  }

  /** Moves focus to the number. */
  @Method()
  async focusInput() {
    this.field?.focus();
  }

  formResetCallback() {
    this.announcement = '';
    this.countryCode = this.initial.countryCode;
    this.lastCountry = this.findCountry(this.initial.countryCode);
    this.load(this.initial.value);
  }

  formDisabledCallback(disabled: boolean) {
    this.formDisabled = disabled;
  }

  formStateRestoreCallback(state: string) {
    this.value = state;
  }

  @Watch('countries')
  protected handleCountriesChange() {
    this.index = createDialIndex(this.countries);
    this.load();
  }

  @Watch('value')
  protected handleValueChange(next: string) {
    if (next === this.phone.value) return;
    const phone = parsePhoneNumber(next ?? '', this.index, this.lastCountry);
    // A page that keeps only the local number hands that back. It is the same number, so typing goes on undisturbed.
    this.show(phone, phone.value === this.phone.value ? this.text : undefined);
  }

  @Watch('countryCode')
  protected handleCountryCodeChange(next?: string) {
    if (next === this.phone.country?.code) return;
    const country = this.findCountry(next);
    if (country) this.show(parsePhoneNumber(this.phone.nationalNumber, this.index, country));
  }

  @Watch('aria-invalid')
  protected handleAriaInvalidChange(next: string | null) {
    this.invalid = next === 'true';
    this.setState('invalid', this.invalid);
  }

  @Watch('open')
  protected handleOpenChange(open: boolean) {
    this.setState('open', open);
    (open ? this.phoneListOpen : this.phoneListClose).emit();
  }

  @Watch('required')
  protected syncForm() {
    const { value, country, isPossible } = this.phone;
    this.setState('filled', Boolean(value));
    this.internals.setFormValue(value);

    const missing = this.required && !value;
    // Without countries there is nothing to check the number against yet.
    const wrong = Boolean(value) && !isPossible && this.countries.length > 0;
    if (!missing && !wrong) {
      this.internals.setValidity({});
      return;
    }
    const message = wrong && !country ? t('Lcz_InvalidCountry', { fallback: 'Invalid Country' }) : t('Lcz_EnterPhoneNumber', { fallback: 'Enter phone number' });
    this.internals.setValidity({ valueMissing: missing, badInput: wrong }, message, this.field);
  }

  private setState(name: 'open' | 'filled' | 'invalid', on: boolean) {
    // Typed as read-only by TypeScript's DOM types, and missing in browsers from before 2024.
    const states = this.internals.states as unknown as Set<string> | undefined;
    if (on) states?.add(name);
    else states?.delete(name);
  }

  private findCountry(code?: string) {
    return code ? this.countries.find(country => country.code?.toUpperCase() === code.toUpperCase()) : undefined;
  }

  /** Reads a number and `countryCode` together, when neither has been read with this list of countries yet. */
  private load(value = this.value ?? '') {
    const country = this.findCountry(this.countryCode);
    // Where countries share a dial code, the code that came with the number says which one it is.
    const own = country && parsePhoneNumber(value, createDialIndex([country]), country);
    this.show(own?.country ? own : parsePhoneNumber(value, this.index, this.lastCountry));
  }

  /** Shows a number the page set, and brings the props in line with it. */
  private show(phone: PhoneNumber, text = phone.country ? phone.nationalNumber : phone.value) {
    this.phone = phone;
    this.text = text;
    this.value = phone.value;
    if (phone.country) {
      this.lastCountry = phone.country;
      this.countryCode = phone.country.code;
    }
    this.syncForm();
  }

  private handleInput = (event: Event) => {
    const field = event.target as WaInput;
    this.text = this.cleanField(field);
    const before = this.phone.country;
    this.commit(parsePhoneNumber(this.text, this.index, this.lastCountry));
    const { country } = this.phone;
    if (country && country !== before) {
      const params = [country.name, country.phone_prefix];
      this.announcement = t('Lcz_SelectedCountryAnnouncement', { fallback: 'Selected country %1 %2', params });
    }
  };

  /** Drops what cannot be part of a phone number, keeping the caret where the user left it. */
  private cleanField(field: WaInput) {
    const clean = cleanPhoneText(field.value ?? '');
    if (clean !== field.value) {
      const { input } = field;
      const caret = cleanPhoneText(input.value.slice(0, input.selectionStart ?? undefined)).length;
      input.value = clean;
      input.setSelectionRange(caret, caret);
      field.value = clean;
    }
    return clean;
  }

  /** The dial code moves next to the flag once the user is done typing it. */
  private handleBlur = () => {
    if (this.phone.country && isInternational(this.text)) this.text = this.phone.nationalNumber;
  };

  /** Enter submits, as in a native field. The input cannot do it itself, because the form is outside its shadow root. */
  private handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && this.el.shadowRoot.activeElement === this.field && !event.isComposing) this.internals.form?.requestSubmit();
  };

  private handleTriggerKeyDown = (event: KeyboardEvent) => {
    const opens = event.key === 'ArrowDown' || event.key === 'ArrowUp';
    // Focus is still here for a moment after the list opens.
    const closes = event.key === 'Escape' && this.open;
    if (!opens && !closes) return;
    event.preventDefault();
    event.stopPropagation();
    this.open = opens;
  };

  private handleCountryPick = (event: CustomEvent<ICountry>) => {
    const country = event.detail;
    this.open = false;
    this.text = this.phone.nationalNumber;
    this.commit(parsePhoneNumber(this.text, this.index, country));
    this.field.focus();
  };

  private handleCountryCancel = () => {
    this.open = false;
    this.trigger.focus();
  };

  /** Closes the list when focus goes anywhere else. The button closes it by itself. */
  private handleListFocusOut = (event: FocusEvent) => {
    if (event.relatedTarget !== this.trigger) this.open = false;
  };

  /** Takes a change the user made, and reports it. */
  private commit(phone: PhoneNumber) {
    const countryChanged = phone.country !== this.phone.country;
    this.phone = phone;
    this.lastCountry = phone.country ?? this.lastCountry;
    this.value = phone.value;
    this.countryCode = phone.country?.code;
    this.syncForm();

    const { value, country, nationalNumber, isPossible } = phone;
    const detail = { value, country, dialCode: country?.phone_prefix ?? '', nationalNumber, isPossible };
    if (countryChanged) this.phoneCountryChange.emit(detail);
    this.phoneChange.emit(detail);
  }

  render() {
    const { country } = this.phone;
    const disabled = this.disabled || this.formDisabled;
    const open = this.open && !disabled;
    const hasHint = Boolean(this.hint) || this.el.querySelector(':scope > [slot="hint"]') !== null;
    const triggerLabel = [t('Lcz_ChangeCountryCallingCode', { fallback: 'Change country calling code' }), country && `${country.name} ${country.phone_prefix}`]
      .filter(Boolean)
      .join(': ');
    return (
      <Host onKeyDown={this.handleKeyDown}>
        <wa-input
          ref={el => (this.field = el as unknown as WaInput)}
          type="tel"
          autocomplete="tel"
          size={this.size}
          class={this.invalid ? 'field field--invalid' : 'field'}
          exportparts="base, label, hint, input"
          required={this.required}
          disabled={disabled}
          placeholder={this.placeholder}
          value={this.text}
          oninput={this.handleInput}
          onblur={this.handleBlur}
        >
          <slot name="label" slot="label">
            {this.label || t('Lcz_PhoneNumber', { fallback: 'Phone number' })}
          </slot>
          {hasHint && (
            <slot name="hint" slot="hint">
              {this.hint}
            </slot>
          )}
          <slot name="end" slot="end"></slot>
          <button
            slot="start"
            type="button"
            class="trigger"
            part="trigger"
            disabled={disabled}
            ref={el => (this.trigger = el)}
            aria-label={triggerLabel}
            aria-haspopup="dialog"
            aria-expanded={String(open)}
            aria-controls={open ? 'country-list' : undefined}
            // Keeps focus in the open list, so that the click below closes it instead of opening it again.
            onMouseDown={event => open && event.preventDefault()}
            onClick={() => (this.open = !this.open)}
            onKeyDown={this.handleTriggerKeyDown}
          >
            {country ? <img class="flag" part="flag" src={country.flag} alt="" /> : <wa-icon name="globe" aria-hidden="true"></wa-icon>}
            {country && !isInternational(this.text) && (
              <bdi class="dial-code" part="dial-code" dir="ltr">
                {country.phone_prefix}
              </bdi>
            )}
            <wa-icon class="caret" name="chevron-down" aria-hidden="true"></wa-icon>
          </button>
        </wa-input>
        <wa-popup anchor={this.trigger} active={open} placement="bottom-start" distance={8} flip shift auto-size="vertical" auto-size-padding={10}>
          {open && (
            <div id="country-list" role="dialog" aria-label={t('Lcz_SelectACountry', { fallback: 'Select a country' })} onFocusout={this.handleListFocusOut}>
              <ir-phone-country-list
                exportparts="search, listbox, option, empty"
                countries={this.countries}
                selected={country}
                onCountry-pick={this.handleCountryPick}
                onCountry-cancel={this.handleCountryCancel}
              ></ir-phone-country-list>
            </div>
          )}
        </wa-popup>
        <span class="visually-hidden" role="status">
          {this.announcement}
        </span>
      </Host>
    );
  }
}
