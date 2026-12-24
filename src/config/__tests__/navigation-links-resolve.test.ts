/**
 * The one navigation, checked where a mistake would be invisible until someone
 * opens the menu: links that go nowhere, words or pictures that do not exist,
 * and services that dropped out of the menu or sit in it twice.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { SERVICE_CONFIGS } from '@/app/[locale]/services/data';
import { mainNavigation, OPENS_ON_PICTURE } from '@/config/navigation';
import deMessages from '../../../messages/de.json';

const items = mainNavigation.flatMap((group) => [group, ...group.items]);

describe('navigation', () => {
  it('has the whole site in it', () => {
    expect(mainNavigation.length).toBeLessThanOrEqual(6);
    expect(items.length).toBeGreaterThan(25);
  });

  it('links only to pages of this site', () => {
    expect(items.filter(({ href }) => !/^\/[a-z]/.test(href))).toEqual([]);
  });

  it('has a word, a sentence and a picture for every line', () => {
    const words = deMessages.nav.items as Record<string, string>;
    for (const { nameKey, descriptionKey, picture } of items) {
      expect(words[nameKey], nameKey).toBeTruthy();
      expect(words[descriptionKey], descriptionKey).toBeTruthy();
      expect(existsSync(path.join(process.cwd(), 'public', picture)), picture).toBe(true);
    }
  });

  it('lists every available service exactly once', () => {
    const links = mainNavigation.flatMap((group) => group.items.map(({ href }) => href));
    for (const { href, available } of SERVICE_CONFIGS)
      expect(links.filter((link) => link === href)).toHaveLength(available ? 1 : 0);
  });

  it('knows which pages open on a picture', () => {
    const pages = path.join(process.cwd(), 'src/app/[locale]');
    const found = readdirSync(pages, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.tsx') && !file.includes('__tests__'))
      .filter((file) =>
        /<PageHero\s+picture=|<PictureSection[^>]*level=\{1\}|<DivisionPage|<SiliconPlanet/.test(
          readFileSync(path.join(pages, file), 'utf8'),
        ),
      )
      .map((file) => path.dirname(file))
      .map((folder) => (folder === '.' ? '/' : `/${folder}`));
    expect([...new Set(found)].sort()).toEqual([...OPENS_ON_PICTURE].sort());
  });
});
