'use client';

/**
 * evig's footer is @bitbaum/sitekit's SiteFooter (fleet AGENTS.md, "The
 * experience belongs to the package"): the columns, how they wrap and the
 * 44px touch targets are the package's. evig supplies the words, the
 * destinations (config/navigation.ts, config/divisions.ts, ROUTES), the
 * newsletter form and its social profiles, when it has any.
 */

import { SiteFooter } from '@bitbaum/sitekit/react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { NewsletterSignup } from '@/components/community/NewsletterSignup';
import { Logo } from '@/components/ui/Logo';
import { mainNavigation, socialLinks } from '@/config/navigation';
import { ORG, CONTACT } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { EVIG_DIVISIONS } from '@/config/divisions';

export default function Footer() {
  const tFooter = useTranslations('footer');
  const tNav = useTranslations('nav');
  const tDivisions = useTranslations('divisions');

  const groups = [
    {
      label: tFooter('navigation'),
      links: [
        ...mainNavigation.map((item) => ({
          href: item.href,
          label: item.nameKey ? tNav(item.nameKey as never) : item.name,
        })),
        { href: ROUTES.public.vision, label: tFooter('vision') },
      ],
    },
    {
      label: tDivisions('overview.eyebrow'),
      links: EVIG_DIVISIONS.map((division) => ({
        href: division.href,
        label: division.wordmark,
      })),
    },
    {
      label: tNav('contact'),
      links: [{ href: `mailto:${CONTACT.email}`, label: CONTACT.email }],
    },
    {
      label: tFooter('legal'),
      links: [
        { href: ROUTES.public.impressum, label: tFooter('impressum') },
        { href: ROUTES.public.datenschutz, label: tFooter('privacyPolicy') },
        { href: ROUTES.public.agb, label: tFooter('termsOfService') },
        { href: ROUTES.public.transparenz, label: tFooter('transparency') },
        { href: ROUTES.public.changelog, label: tFooter('changelog') },
        { href: ROUTES.public.roadmap, label: tFooter('roadmap') },
        { href: ROUTES.public.mitgliedWerden, label: tNav('membership') },
      ],
    },
    // Only when evig actually has profiles (see socialLinks).
    ...(socialLinks.length > 0
      ? [{ label: 'Social', links: socialLinks.map((s) => ({ href: s.href, label: s.name })) }]
      : []),
  ];

  return (
    <SiteFooter
      appearance="application"
      chrome={{ name: ORG.name, tagline: tFooter('mission'), footerNote: tFooter('mission') }}
      Link={Link}
      label={tFooter('navigation')}
      brand={<Logo linked={false} showText />}
      intro={<p>{tFooter('mission')}</p>}
      groups={groups}
      year={new Date().getFullYear()}
      copyright={
        <>
          &copy; {new Date().getFullYear()} {ORG.name}. {tFooter('allRightsReserved')}
        </>
      }
      extra={
        <div className="sk-footer-aside">
          <NewsletterSignup source="footer" />
        </div>
      }
    />
  );
}
