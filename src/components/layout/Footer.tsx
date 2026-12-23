'use client';

import { Link } from '@/i18n/navigation';
import { mainNavigation, socialLinks } from '@/config/navigation';
import { Logo } from '@/components/ui/Logo';
import { Mail } from 'lucide-react';
import { ORG, CONTACT } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { EVIG_DIVISIONS } from '@/config/divisions';
import { NewsletterSignup } from '@/components/community/NewsletterSignup';
import { FeedbackLink } from '@/components/feedback/FeedbackLink';
import Heading from '@/components/ui/Heading';
import { useTranslations } from 'next-intl';

// Every footer link is a 44px target (fleet nav contract rule 3) — the hit
// area grows, the text does not. The lists drop their space-y-2 to pay for it.
const FOOTER_LINK =
  'inline-flex min-h-touch min-w-touch items-center text-sm text-text-secondary hover:text-text-primary transition-colors';
const FOOTER_LEGAL_LINK =
  'inline-flex min-h-touch min-w-touch items-center hover:text-text-primary transition-colors';

/** Footer: every way onward, then the small print. Stands on the page itself. */
export default function Footer() {
  const tFooter = useTranslations('footer');
  const tNav = useTranslations('nav');
  const tDivisions = useTranslations('divisions');
  const tCookies = useTranslations('cookies');

  return (
    <footer className="border-t border-subtle pb-[var(--bottom-nav-clearance,0px)] text-text-primary">
      <div className="ui-public-column py-14 sm:py-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {/* Brand Section */}
          <div className="col-span-2 max-w-xs lg:col-span-1">
            <Logo className="mb-4" showText={true} />
            <p className="text-sm text-text-secondary">{tFooter('mission')}</p>
          </div>

          {/* Navigation Section */}
          <nav aria-label={tFooter('navigation')}>
            <Heading
              level={3}
              className="mb-2 font-sans text-sm font-medium tracking-normal text-text-tertiary sm:text-sm"
            >
              {tFooter('navigation')}
            </Heading>
            <ul>
              {mainNavigation.map((item) => (
                <li key={item.name}>
                  {item.external ? (
                    <a
                      href={item.href}
                      className={FOOTER_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.nameKey ? tNav(item.nameKey as never) : item.name}
                    </a>
                  ) : (
                    <Link href={item.href} className={FOOTER_LINK}>
                      {item.nameKey ? tNav(item.nameKey as never) : item.name}
                    </Link>
                  )}
                </li>
              ))}
              <li>
                <Link href={ROUTES.public.vision} className={FOOTER_LINK}>
                  {tFooter('vision')}
                </Link>
              </li>
            </ul>
          </nav>

          {/* Divisions — the four evig lenses (SSOT: config/divisions.ts) */}
          <nav aria-label={tDivisions('overview.eyebrow')}>
            <Heading
              level={3}
              className="mb-2 font-sans text-sm font-medium tracking-normal text-text-tertiary sm:text-sm"
            >
              {tDivisions('overview.eyebrow')}
            </Heading>
            <ul>
              {EVIG_DIVISIONS.map((division) => (
                <li key={division.id}>
                  <Link href={division.href} className={FOOTER_LINK}>
                    {division.wordmark}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact Section */}
          <div>
            <Heading
              level={3}
              className="mb-2 font-sans text-sm font-medium tracking-normal text-text-tertiary sm:text-sm"
            >
              {tNav('contact')}
            </Heading>
            <address className="space-y-4 not-italic">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-text-tertiary shrink-0" />
                <a href={`mailto:${CONTACT.email}`} className={FOOTER_LINK}>
                  {CONTACT.email}
                </a>
              </div>
            </address>
          </div>
        </div>

        {/* Newsletter */}
        <div className="mt-14 max-w-xl">
          <NewsletterSignup source="footer" />
        </div>

        {/* Social Links — only when evig actually has profiles (see socialLinks) */}
        {socialLinks.length > 0 && (
          <div className="mt-8 pt-6 border-t flex justify-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                className="p-2 text-text-tertiary hover:text-text-primary transition-colors rounded-md hover:bg-surface-raised dark:hover:bg-surface-base/4"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="sr-only">{social.name}</span>
                <social.icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        )}

        {/* Legal Links — routes from ROUTES.public SSOT */}
        <div className="mt-14 border-t border-subtle pt-6">
          <nav
            aria-label={tFooter('legal')}
            className="flex flex-wrap gap-x-6 text-sm text-text-tertiary"
          >
            <Link href={ROUTES.public.impressum} className={FOOTER_LEGAL_LINK}>
              {tFooter('impressum')}
            </Link>
            <Link href={ROUTES.public.datenschutz} className={FOOTER_LEGAL_LINK}>
              {tFooter('privacyPolicy')}
            </Link>
            <Link href={ROUTES.public.agb} className={FOOTER_LEGAL_LINK}>
              {tFooter('termsOfService')}
            </Link>
            <Link href={ROUTES.public.transparenz} className={FOOTER_LEGAL_LINK}>
              {tFooter('transparency')}
            </Link>
            <Link href={ROUTES.public.changelog} className={FOOTER_LEGAL_LINK}>
              {tFooter('changelog')}
            </Link>
            <Link href={ROUTES.public.roadmap} className={FOOTER_LEGAL_LINK}>
              {tFooter('roadmap')}
            </Link>
            <Link href={ROUTES.public.mitgliedWerden} className={FOOTER_LEGAL_LINK}>
              {tNav('membership')}
            </Link>
            <FeedbackLink className={FOOTER_LEGAL_LINK} />
          </nav>
        </div>

        {/* Copyright */}
        <div className="mt-4 space-y-1 text-sm text-text-tertiary">
          <p>
            &copy; {new Date().getFullYear()} {ORG.name}. {tFooter('allRightsReserved')}
          </p>
          {/* Only essential cookies are set, so this is information, not a
              question: it belongs here, not across the page. */}
          <p>{tCookies('description')}</p>
        </div>
      </div>
    </footer>
  );
}
