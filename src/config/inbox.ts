/**
 * The words of the admin inbox: what a message is about, and the reply that is
 * written already. A person reads it, fills it in and sends it.
 */
export type InboxKind = 'order' | 'builders' | 'access' | 'other';

export const INBOX_KINDS: Record<InboxKind, string> = {
  order: 'Bestellung',
  builders: 'Computer',
  access: 'Zugang',
  other: 'Rückmeldung', // i18n-ok
};

export const REPLY_DRAFTS: Record<'de' | 'en', Record<InboxKind, string>> = {
  de: {
    order:
      'danke für deine Bestellung. Das Gerät ist für dich reserviert.\n\nAbholen kannst du es in Zürich. Welcher Tag passt dir? Bezahlen kannst du bei der Abholung, bar oder mit TWINT.', // i18n-ok
    builders:
      'danke für deine Anfrage. Ich habe sie gelesen und schlage dir Folgendes vor:\n\nComputer: \nPreis: CHF \nBereit in: \n\nPasst das so?', // i18n-ok
    access:
      'danke, dass du uns geschrieben hast. Wir schauen gern, wie wir dir helfen können.\n\nWas brauchst du als Erstes: einen Computer, eine Software oder jemanden, der dir etwas zeigt?', // i18n-ok
    other: 'danke für deine Nachricht.\n\n', // i18n-ok
  },
  en: {
    order:
      'Thank you for your order. The device is reserved for you.\n\nYou can pick it up in Zurich. Which day suits you? You can pay when you collect it, in cash or with TWINT.',
    builders:
      'Thank you for your request. I have read it and suggest the following:\n\nComputer: \nPrice: CHF \nReady in: \n\nDoes that work for you?',
    access:
      'Thank you for writing to us. We are glad to see how we can help.\n\nWhat do you need first: a computer, a piece of software, or someone to show you how something works?',
    other: 'Thank you for your message.\n\n',
  },
};

export const REPLY_FRAME = {
  de: { greeting: 'Hallo', closing: 'Freundliche Grüsse' }, // i18n-ok
  en: { greeting: 'Hello', closing: 'Kind regards' },
} as const;

/** The headline of a message from somebody who left no address. */
export const NO_ADDRESS = 'Ohne Adresse';
