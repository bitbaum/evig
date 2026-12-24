import type { SiteSuggestion } from '@/db/schema/content';
import { toInboxItem } from '../inbox';

const row = (over: Partial<SiteSuggestion>): SiteSuggestion => ({
  id: 'a',
  suggestion: 'ThinkPad · CHF 300',
  contact: 'someone@example.org',
  page: '/marketplace/cart',
  url: 'https://evig.example/marketplace/cart',
  pageTitle: 'Bestellung',
  pageSection: 'order',
  scope: 'page',
  selectedElements: null,
  authorUserId: null,
  resolved: false,
  createdAt: '2026-12-24T08:00:00.000Z',
  reply: null,
  repliedAt: null,
  ...over,
});

describe('toInboxItem', () => {
  it('writes the reply to an order in the language it came in', () => {
    const german = toInboxItem(row({}));
    expect(german).toMatchObject({
      kind: 'Bestellung',
      replyTo: 'someone@example.org',
      done: false,
    });
    expect(german.draft).toContain('danke für deine Bestellung');
    const english = toInboxItem(row({ url: 'https://evig.example/en/marketplace/cart' }));
    expect(english.draft).toContain('Thank you for your order');
  });

  it('offers no reply where nobody left an address', () => {
    expect(toInboxItem(row({ contact: null })).replyTo).toBeUndefined();
    expect(toInboxItem(row({ contact: '079 000 00 00' })).replyTo).toBeUndefined();
  });

  it('keeps the answer that was sent', () => {
    const item = toInboxItem(
      row({ resolved: true, reply: 'Ja', repliedAt: '2026-12-24T09:00:00Z' }),
    );
    expect(item).toMatchObject({ done: true, reply: { text: 'Ja', at: '2026-12-24T09:00:00Z' } });
  });
});
