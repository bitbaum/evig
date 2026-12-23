/**
 * evig spun off from Revamp-IT. It says so on /about, /vision and in one
 * article, and nowhere else (owner, 2026-12-23). Revamp-IT's history, press and
 * numbers were once presented as evig's own, in the blog and in the
 * assistant's instructions. These cases keep that from coming back.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RETIRED_POST_REDIRECTS } from '@/config/blog';
import { REVAMPIT_LISTING_DELIVERY } from '@/config/marketplace';
import { CONTACT, ORG, ORG_ORIGIN } from '@/config/org';
import { SHOP_SELLER, deliverableAddress } from '@/config/shop-seller';
import { SYSTEM_PROMPT } from '@/lib/hirn/system-prompt';

const POSTS = join(process.cwd(), 'content/posts');
const ORIGIN_STORY = 'gebaut-nicht-gewollt';
const slugOf = (file: string) => file.replace(/(\.[a-z]{2})?\.md$/, '');

describe('Revamp-IT appears only as evig’s origin', () => {
  const posts = readdirSync(POSTS)
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({ file, text: readFileSync(join(POSTS, file), 'utf8') }));

  it('is named in no published article except the origin story', () => {
    const offenders = posts
      .filter(
        ({ file, text }) => slugOf(file) !== ORIGIN_STORY && !/^published: false$/m.test(text),
      )
      // Image file names keep their old spelling; readers never see them.
      .filter(({ text }) => /revamp-?(it|info)/i.test(text.replace(/\/blog\/[\w.-]+/g, '')))
      .map(({ file }) => file);
    expect(offenders).toEqual([]);
  });

  it('redirects every retired article, and keeps it offline in every language', () => {
    const live = posts
      .filter(
        ({ file, text }) =>
          slugOf(file) in RETIRED_POST_REDIRECTS && !/^published: false$/m.test(text),
      )
      .map(({ file }) => file);
    expect(live).toEqual([]);
  });

  it('sells as evig, and sends mail about the shop to evig', () => {
    expect(SHOP_SELLER.name).toBe(ORG.name);
    expect(REVAMPIT_LISTING_DELIVERY.pickupLocation).not.toMatch(/revamp/i);
    expect(deliverableAddress('Shop@revamp-it.ch')).toBe(CONTACT.email);
    expect(deliverableAddress('member@example.org')).toBe('member@example.org');
  });

  it('gives the assistant the origin, but none of Revamp-IT’s record as evig’s', () => {
    expect(SYSTEM_PROMPT).toContain(`Abspaltung von ${ORG_ORIGIN.name}`);
    expect(SYSTEM_PROMPT).not.toMatch(/Wipkingen|Toni Molkerei|SRF|Jahresbudget|Tonnen CO₂/);
  });
});
