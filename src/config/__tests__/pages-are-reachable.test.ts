import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isUnlocalised } from '@/i18n/unlocalised';

/**
 * The proxy sends every address that is not on the unlocalised list to
 * `[locale]/…`, so a page written elsewhere can never be opened. Seven such
 * pages (1,700 lines) had collected by 2026-12-24.
 */
describe('pages', () => {
  it('all sit where the proxy can reach them', () => {
    const root = path.join(process.cwd(), 'src/app');
    const unreachable = readdirSync(root, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('page.tsx') && !file.startsWith('[locale]'))
      .filter((file) => !isUnlocalised(`/${file}`));
    expect(unreachable).toEqual([]);
  });
});
