import { type EditSetupParams, SetupService } from '@/services/setup';
import { showToast } from '@/utils/utils';
import { Component, Event, EventEmitter, Prop, State, h } from '@stencil/core';
import { type DuplicateSyncPlan, planDuplicateSync } from '../../duplicate-sync';
import { buildEditSetupParams } from '../../setup-mapping';
import { getSyncPrompt, narrowSyncPlan } from '../../sync-policy';
import { DuplicateSibling, EntrySavedDetail, TranslationEntry, TranslationLanguage } from '../../types';
import { diffValues, getCopiedEntry, getSourceLanguage, hasValue } from '../../utils';
import { t } from '@/services/locale/t';

/** Every key the form creates starts with this — the Key field's mask prepends it. */
const KEY_PREFIX = 'Lcz_';

/** Pulls a `{ "code": "translation" }` object out of an AI reply, tolerating markdown fences and surrounding prose. */
function extractTranslationObject(text: string): Record<string, unknown> | null {
  const trimmed = text?.trim();
  if (!trimmed) {
    return null;
  }
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  const candidate = fenced ? fenced[1] : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end < start) {
    return null;
  }
  try {
    const parsed = JSON.parse(candidate.slice(start, end + 1));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * Owns the create/edit draft for a single translation key and saves it directly —
 * the drawer around this form is a dumb open/close shell.
 */
@Component({
  tag: 'ir-translations-entry-form',
  styleUrl: 'ir-translations-entry-form.css',
  scoped: true,
})
export class IrTranslationsEntryForm {
  @Prop() formId: string;
  @Prop() languages: TranslationLanguage[] = [];
  /** The entry being edited. Null puts the form in create mode. */
  @Prop() entry: TranslationEntry | null = null;
  /** Keys already used in the active table, for duplicate detection. */
  @Prop() existingKeys: string[] = [];
  /** DISPLAY_ORDER a brand-new key should get — one past the highest order already in the table. */
  @Prop() nextDisplayOrder: number = 0;
  @Prop() tableName: string;
  @Prop() ownerId: number;
  @Prop() entryUserId: number;
  /** Rows in other used tables sharing `entry`'s description — language changes are written to them in the same batch. */
  @Prop() duplicateSiblings: DuplicateSibling[] = [];

  /** Fired after the write lands, with what was saved — the manager propagates language changes to the row's duplicates from it. */
  @Event() entrySaved: EventEmitter<EntrySavedDetail>;
  @Event() submitDisabledChange: EventEmitter<boolean>;
  @Event() isSubmittingChange: EventEmitter<boolean>;

  @State() key: string = '';
  @State() values: Record<string, string> = {};
  @State() isSubmitting: boolean = false;

  private keyInputRef?: HTMLIrInputElement;
  private syncDialogRef?: HTMLIrTranslationsSyncDialogElement;
  private setupService = new SetupService();
  /** Key the copied row was last applied for — so backspacing and retyping it doesn't re-fill and re-toast. */
  private filledFromCopiedKey: string | null = null;

  componentWillLoad() {
    this.key = this.entry?.key ?? '';
    this.values = { ...(this.entry?.values ?? {}) };
    this.submitDisabledChange.emit(!this.isValid);
  }

  componentDidLoad() {
    requestAnimationFrame(() => this.keyInputRef?.focusInput());
  }

  private get isEditing(): boolean {
    return !!this.entry;
  }

  private get trimmedKey(): string {
    return this.key.trim();
  }

  private get isDuplicateKey(): boolean {
    if (!this.trimmedKey) {
      return false;
    }
    if (this.isEditing && this.trimmedKey === this.entry.key) {
      return false;
    }
    return this.existingKeys.includes(this.trimmedKey);
  }

  private get isValid(): boolean {
    return this.trimmedKey.length > 0 && !this.isDuplicateKey;
  }

  private get translatedCount(): number {
    return this.languages.filter(language => hasValue(this.values[language.code])).length;
  }

  private get sourceLanguage(): TranslationLanguage | undefined {
    return getSourceLanguage(this.languages);
  }

  private get targetLanguages(): TranslationLanguage[] {
    const sourceCode = this.sourceLanguage?.code;
    return this.languages.filter(language => language.code !== sourceCode);
  }

  private get missingLanguages(): TranslationLanguage[] {
    return this.targetLanguages.filter(language => !hasValue(this.values[language.code]));
  }

  private get canCopyPrompt(): boolean {
    return hasValue(this.values[this.sourceLanguage?.code]) && this.missingLanguages.length > 0;
  }

  private get canPasteTranslations(): boolean {
    return this.targetLanguages.length > 0;
  }

  private get canClearTranslations(): boolean {
    return this.targetLanguages.some(language => hasValue(this.values[language.code]));
  }

  private buildTranslationPrompt(): string {
    const source = this.sourceLanguage;
    const missing = this.missingLanguages;
    const targets = missing.map(language => `${language.name} (${language.code})`).join(', ');
    return [
      `Translate the following UI text from ${source.name} (${source.code}) into: ${targets}.`,
      '',
      'Text:',
      '"""',
      this.values[source.code],
      '"""',
      '',
      'Rules:',
      '- Preserve placeholders, variables, and HTML tags exactly (e.g. {0}, %s, {{name}}, <b>).',
      '- Keep the tone and length appropriate for a UI label, button, or short message.',
      '- Reply with ONLY a JSON object mapping each language code to its translation — no explanation, no markdown fences.',
      '',
      `Example shape: {${missing.map(language => `"${language.code}": "..."`).join(', ')}}`,
    ].join('\n');
  }

  private handleCopyPrompt = async () => {
    if (!this.canCopyPrompt) {
      return;
    }
    try {
      await navigator.clipboard.writeText(this.buildTranslationPrompt());
      showToast({ type: 'success', title: 'Prompt copied — paste it into your AI chatbot.' });
    } catch (error) {
      console.error(error);
      showToast({ type: 'error', title: 'Unable to copy prompt to clipboard.' });
    }
  };

  private handlePasteTranslations = async () => {
    let text: string;
    try {
      text = await navigator.clipboard.readText();
    } catch (error) {
      console.error(error);
      showToast({ type: 'error', title: 'Unable to read clipboard — allow clipboard access and try again.' });
      return;
    }

    const parsed = extractTranslationObject(text);
    if (!parsed) {
      showToast({ type: 'error', title: "Couldn't find a translation JSON object in the clipboard." });
      return;
    }

    const targetCodes = new Set(this.targetLanguages.map(language => language.code));
    const next = { ...this.values };
    let filled = 0;
    for (const [code, value] of Object.entries(parsed)) {
      const normalizedCode = code.trim();
      if (!targetCodes.has(normalizedCode) || typeof value !== 'string' || !hasValue(value)) {
        continue;
      }
      next[normalizedCode] = value;
      filled++;
    }

    if (filled === 0) {
      showToast({ type: 'error', title: 'No matching language codes found in the clipboard text.' });
      return;
    }

    this.values = next;
    showToast({ type: 'success', title: `Filled ${filled} translation${filled === 1 ? '' : 's'} from clipboard.` });
  };

  /** Blanks every language but the source one. Only the draft changes — nothing is written until Save. */
  private handleClearTranslations = () => {
    const cleared = Object.fromEntries(this.targetLanguages.map(language => [language.code, '']));
    this.values = { ...this.values, ...cleared };
  };

  private handleKeyChange(value: string) {
    this.key = value ?? '';
    this.submitDisabledChange.emit(!this.isValid);
    this.fillFromCopiedEntry();
  }

  /**
   * The other half of the table's "Copy row": a new entry given the copied row's
   * key inherits its translations. Only blanks are filled, so anything already
   * typed into a language field stays.
   */
  private fillFromCopiedEntry() {
    const copied = getCopiedEntry();
    const key = this.trimmedKey;
    // The mask prepends KEY_PREFIX to whatever is pasted, so a row copied from a
    // table whose keys lack it ("001") arrives here as "Lcz_001" — still a match.
    const matches = !!copied && (key === copied.key || key === KEY_PREFIX + copied.key);
    if (this.isEditing || !key || !matches || this.filledFromCopiedKey === key) {
      return;
    }
    const next = { ...this.values };
    let filled = 0;
    for (const language of this.languages) {
      const value = copied.values[language.code];
      if (hasValue(value) && !hasValue(next[language.code])) {
        next[language.code] = value;
        filled++;
      }
    }
    this.filledFromCopiedKey = key;
    if (filled === 0) {
      return;
    }
    this.values = next;
    showToast({ type: 'success', title: `Filled ${filled} translation${filled === 1 ? '' : 's'} from the copied row.` });
  }

  private handleSubmit = async (event: Event) => {
    event.preventDefault();
    if (!this.isValid) {
      return;
    }

    const previous = this.entry;
    // CODE_NAME is the natural key Edit_Setup upserts on, so changing it
    // creates a brand-new row — the old one has to be soft-deleted explicitly,
    // otherwise it lingers behind as an orphaned duplicate.
    const keyChanged = !!previous && previous.key !== this.trimmedKey;
    // A brand-new row either way (fresh create, or the rename's replacement
    // row) — meta is dropped below for both, so it has no displayOrder to
    // inherit and would otherwise default to 0, jumping to the front.
    const isNewRow = !previous || keyChanged;

    this.isSubmitting = true;
    this.isSubmittingChange.emit(true);
    try {
      // Everything this save needs goes out as one Edit_Setup_Many: the soft-delete of
      // a renamed key, the row itself, and its duplicates in other tables. A plain
      // Edit_Setup is only used when there's nothing else to send.
      const writes: EditSetupParams[] = [];
      if (keyChanged) {
        writes.push(
          buildEditSetupParams({
            ownerId: this.ownerId,
            entryUserId: this.entryUserId,
            tableName: this.tableName,
            key: previous.key,
            values: previous.values,
            meta: previous.meta,
            isDeleted: true,
            touch: true,
          }),
        );
      }
      writes.push(
        buildEditSetupParams({
          ownerId: this.ownerId,
          entryUserId: this.entryUserId,
          tableName: this.tableName,
          key: this.trimmedKey,
          values: this.values,
          meta: keyChanged ? undefined : previous?.meta,
          touch: true,
          displayOrder: isNewRow ? this.nextDisplayOrder : undefined,
        }),
      );

      // Duplicates are keyed by the row as it was, so a rename still finds them. If they
      // can't be read the user's own save still goes out, just without them.
      let syncFailed = false;
      let sync = previous
        ? await planDuplicateSync(this.setupService, {
            siblings: this.duplicateSiblings,
            changedValues: diffValues(previous.values, this.values),
            ownerId: this.ownerId,
            entryUserId: this.entryUserId,
            touch: true,
          }).catch((error): DuplicateSyncPlan => {
            console.error(error);
            syncFailed = true;
            return { params: [], entries: [] };
          })
        : ({ params: [], entries: [] } as DuplicateSyncPlan);

      // Edits crossing into or out of a sync-guarded table need the user's say-so.
      // Dismissing the prompt abandons the save and leaves the drawer open.
      const prompt = getSyncPrompt(this.tableName, sync.entries);
      if (prompt.kind !== 'none') {
        const answer = await this.syncDialogRef?.ask(prompt);
        if (!answer) {
          return;
        }
        sync = narrowSyncPlan(sync, answer);
      }
      writes.push(...sync.params);

      if (writes.length > 1) {
        await this.setupService.editSetupMany(writes);
      } else {
        await this.setupService.editSetup(writes[0]);
      }

      showToast(syncFailed ? { type: 'error', title: 'Saved, but its duplicate rows could not be updated' } : { type: 'success', title: previous ? 'Key updated' : 'Key created' });
      this.entrySaved.emit({ tableName: this.tableName, key: this.trimmedKey, syncedCount: sync.entries.length });
    } finally {
      this.isSubmitting = false;
      this.isSubmittingChange.emit(false);
    }
  };

  render() {
    const total = this.languages.length;
    const translated = this.translatedCount;

    return (
      <form id={this.formId} class="entry-form__body" onSubmit={this.handleSubmit} novalidate>
        <ir-input
          label="Key"
          readonly={this.isEditing}
          autocomplete="off"
          mask={{
            mask: `{${KEY_PREFIX}}TEXT`,
            eager: true,
            blocks: {
              TEXT: {
                mask: '*', // Accept any character
                repeat: Infinity, // Unlimited characters
              },
            },
          }}
          spellcheck={false}
          class="entry-form__key-input"
          value={this.key}
          placeholder="e.g. Lcz_BookingConfirmed"
          onText-change={e => this.handleKeyChange(e.detail)}
          ref={el => (this.keyInputRef = el)}
        >
          <wa-copy-button value={this.key ?? ''} slot="end"></wa-copy-button>
        </ir-input>
        {this.isDuplicateKey && (
          <p class="entry-form__error" role="alert">
            This key already exists in this table.
          </p>
        )}

        <div class="entry-form__section">
          <div class="entry-form__section-header">
            <h3 class="entry-form__section-title">Translations</h3>
            <span class="entry-form__section-meta">
              {translated} of {total} filled
            </span>
          </div>

          {this.targetLanguages.length > 0 && (
            <div class="entry-form__ai-actions">
              <ir-custom-button size="s" appearance="outlined" variant="neutral" disabled={!this.canCopyPrompt} onClickHandler={this.handleCopyPrompt}>
                <wa-icon name="copy" slot="start" aria-hidden="true"></wa-icon>
                Copy AI prompt
              </ir-custom-button>
              <ir-custom-button size="s" appearance="outlined" variant="neutral" disabled={!this.canPasteTranslations} onClickHandler={this.handlePasteTranslations}>
                <wa-icon name="clipboard" slot="start" aria-hidden="true"></wa-icon>
                Paste AI translations
              </ir-custom-button>
              <ir-custom-button
                size="s"
                appearance="outlined"
                variant="neutral"
                disabled={!this.canClearTranslations || this.isSubmitting}
                onClickHandler={this.handleClearTranslations}
              >
                <wa-icon name="eraser" slot="start" aria-hidden="true"></wa-icon>
                Clear translations
              </ir-custom-button>
            </div>
          )}

          {total === 0 ? (
            <ir-empty-state message="No languages configured yet. Add one from Manage languages first."></ir-empty-state>
          ) : (
            <div class="entry-form__fields">
              {this.languages.map(language => (
                <div class="entry-form__field" key={language.code} dir={language.code === 'ar' ? 'rtl' : 'ltr'}>
                  <wa-textarea
                    class="entry-form__value-input"
                    id={language.code}
                    size="s"
                    rows={2}
                    resize="auto"
                    value={this.values[language.code] ?? ''}
                    placeholder="Enter translation…"
                    oninput={(e: Event) => (this.values = { ...this.values, [language.code]: (e.target as HTMLTextAreaElement).value })}
                  >
                    {/* Slotted so the source marker sits on the label line rather than below the field, where a hint would read as belonging to the next one. */}
                    <span slot="label" class="entry-form__field-label">
                      {language.name}
                      <span class="entry-form__field-code">{language.code.toUpperCase()}</span>
                      {language.isSource && <span class="entry-form__field-source">{t('Lcz_Source', { fallback: 'Source' })}</span>}
                    </span>
                  </wa-textarea>
                  <wa-copy-button class="entry-form__value-copy" value={this.values[language.code] ?? ''}></wa-copy-button>
                </div>
              ))}
            </div>
          )}
        </div>
        <ir-translations-sync-dialog ref={el => (this.syncDialogRef = el)}></ir-translations-sync-dialog>
      </form>
    );
  }
}
