import { navGroups, navLinks } from '@/components/layout/header/nav-groups';
import type { NavigationItem } from '@/config/navigation';

// Like next-intl: a known key gives its words, an unknown one gives its own path.
const words: Record<string, string> = {
  'items.about': 'About',
  'items.whoWeAre': 'Who we are',
  'items.trust': 'Trust',
  'items.vision': 'Vision',
  'items.blog': 'Blog',
};
const t = (key: string) => words[key] ?? `nav.${key}`;

const items: NavigationItem[] = [
  {
    name: 'Über uns',
    nameKey: 'about',
    href: '/about',
    descriptionKey: 'aboutDesc',
    subItems: [
      { name: 'Wer wir sind', nameKey: 'whoWeAre', href: '/about', isSection: true },
      { name: 'Vision', nameKey: 'vision', href: '/vision', descriptionKey: 'visionDesc' },
      { name: 'Vertrauen', nameKey: 'trust', href: '/transparenz', isSection: true },
      { name: 'FAQ', nameKey: 'faq', href: '/faq' },
    ],
  },
  { name: 'Blog', nameKey: 'blog', href: '/blog' },
  { name: 'Kontakt', nameKey: 'contact', href: '/contact', highlight: true },
];

describe('navGroups', () => {
  it('turns a menu into a group with its sections as subheadings', () => {
    const [group] = navGroups(items, t);
    expect(group.label).toBe('About');
    expect(group.overview).toEqual({ path: '/about', label: 'About' });
    expect(group.items).toEqual([]);
    expect(group.sections?.map((s) => s.label)).toEqual(['Who we are', 'Trust']);
    expect(group.sections?.[0].items[0]).toMatchObject({
      path: '/vision',
      label: 'Vision',
    });
  });

  it('leaves the call to action and plain links out of the groups', () => {
    expect(navGroups(items, t)).toHaveLength(1);
    expect(navLinks(items, t).map((l) => l.path)).toEqual(['/blog']);
  });
});
