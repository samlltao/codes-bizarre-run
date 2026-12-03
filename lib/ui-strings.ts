// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
  siteSkip: 'Skip to content',
  siteNavigation: 'Main navigation',
  contactEmail: 'Reply email (optional)',
  contactMessage: 'Message',
  contactSending: 'Sending message…',
  contactSend: 'Send message',
  contactSent: 'Your message was sent.',
  contactFailed: 'Your message could not be sent. Please try again.',
  contactInvalid: 'Enter a message and check your reply email if you provided one.',
  contactRateLimited: 'Too many attempts. Wait a few minutes before trying again.',
  legalUpdated: 'Last updated',
  legalTopics: 'On this page',
  legalContact: 'Contact Codes Bizarre Run',
  legalCodes: 'A Bizarre Run code status',
  frequentlyAskedQuestions: 'Frequently asked questions',
  lookupLabel: 'Enter a code',
  lookupWaiting: 'Enter a code to find',
  lookupAction: 'Find code',
  lookupSearching: 'Finding code…',
  lookupMissingQuery: 'Enter a code to search the list.',
  lookupUnavailable: 'The lookup could not run. You can still browse the entries below.',
  lookupNoResult: 'No matching code. Check the spelling or try part of the code.',
  lookupPages: 'Code table pages',
  lookupPrevious: 'Previous',
  lookupNext: 'Next',
  lookupPage: 'Page {page} of {total}',
  lookupMatch: 'Matching entries',
  lookupCopy: 'Copy',
  lookupCopyCode: 'Copy {code}',
  lookupCopied: 'Copied',
  lookupCopyFailed: 'Copy unavailable. Select the code to copy it.',
  lookupChecked: 'Last checked',
  lookupConflict: 'Conflicting reports',
  lookupSource: 'Source report',
  lookupOtherReport: 'Compare Beebom',
  gamePhotoAlt: 'Hands holding a phone with a puzzle game on the screen',
  gamePhotoCredit: 'Gaming photograph by Onur Binay on Unsplash',
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
