import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The admin layout only asks "is this staff?". Whether somebody may see THIS
 * section is each page's own question, and 24 server-rendered pages did not
 * ask it: taking «Termine» away from a person hid the menu entry and left the
 * customers' addresses one typed URL away. A page that renders in the browser
 * gets its data from /api, where withAdmin asks.
 */
const ROOT = join(process.cwd(), 'src/app/admin');

/** Shows only the reader's own profile, or re-exports a page listed on its own. */
const OPEN_TO_STAFF = new Set([
  'team/me/page.tsx',
  'team/me/edit/page.tsx',
  'intake/capture/page.tsx',
]);

const pages = readdirSync(ROOT, { recursive: true, encoding: 'utf8' })
  .filter((name) => name.endsWith('page.tsx'))
  .map((name) => relative(ROOT, join(ROOT, name)));

describe('admin pages', () => {
  it('every server-rendered page checks its section', () => {
    const unguarded = pages.filter((name) => {
      if (OPEN_TO_STAFF.has(name)) return false;
      const source = readFileSync(join(ROOT, name), 'utf8');
      if (/^['"]use client['"]/m.test(source)) return false;
      if (/\b(requireSection|requireAnySection|canAccessSection|isSuperAdmin)\(/.test(source))
        return false;
      // A page that is only a redirect shows nothing.
      return !/export default function \w+\(\) \{\s*redirect\([^)]*\);\s*\}/.test(source);
    });
    expect(unguarded).toEqual([]);
    expect(pages.length).toBeGreaterThan(50);
  });
});
