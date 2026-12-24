import { useTranslations } from 'next-intl';
import { NewsletterSignup } from '@/components/community/NewsletterSignup';
import { FeedbackLink } from '@/components/feedback/FeedbackLink';
import { LocaleSwitcher } from '@/components/ui/LocaleSwitcher';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { mainNavigation, type NavigationGroup } from '@/config/navigation';
import { CONTACT, ORG } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

/** Every link is a 44px target: the hit area grows, the text does not. */
const LINK =
  'inline-flex min-h-touch min-w-touch items-center text-text-secondary transition-colors hover:text-text-primary';

const SMALL_PRINT = [
  { href: ROUTES.public.impressum, key: 'impressum' },
  { href: ROUTES.public.datenschutz, key: 'privacyPolicy' },
  { href: ROUTES.public.agb, key: 'termsOfService' },
  { href: ROUTES.public.changelog, key: 'changelog' },
  { href: ROUTES.public.roadmap, key: 'roadmap' },
] as const;

function Links({ group }: { group: NavigationGroup }) {
  const t = useTranslations('nav.items');
  return (
    <ul className="pb-4 lg:pb-0">
      {group.items.map((item) => (
        <li key={item.nameKey}>
          <Link href={item.href} className={`${LINK} text-sm lg:min-h-9`}>
            {t(item.nameKey as never)}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The end of every page: one sentence, the whole site at a glance, the name. */
export default function Footer() {
  const t = useTranslations('footer');
  const tItems = useTranslations('nav.items');
  const tCookies = useTranslations('cookies');

  return (
    <footer className="ui-footer relative overflow-hidden border-t border-subtle text-text-primary">
      <div className="ui-public-column pt-20 sm:pt-28">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-20">
          <p className="ui-public-display-md max-w-[24ch]">{t('mission')}</p>
          <NewsletterSignup source="footer" />
        </div>

        {/* A phone opens one list at a time; a wide screen shows them all. */}
        <nav aria-label={t('navigation')} className="mt-16 sm:mt-24">
          <div className="divide-y divide-subtle border-y border-subtle lg:hidden">
            {mainNavigation.map((group) => (
              <details key={group.nameKey} name="footer" className="ui-footer-fold">
                <summary className="flex min-h-touch cursor-pointer items-center justify-between py-3 font-medium">
                  {tItems(group.nameKey as never)}
                </summary>
                <Links group={group} />
              </details>
            ))}
          </div>
          <div className="hidden grid-cols-6 gap-6 lg:grid">
            {mainNavigation.map((group) => (
              <div key={group.nameKey}>
                <Link href={group.href} className={`${LINK} text-sm font-medium text-text-primary`}>
                  {tItems(group.nameKey as never)}
                </Link>
                <Links group={group} />
              </div>
            ))}
          </div>
        </nav>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 sm:mt-16">
          <nav aria-label={t('legal')} className="flex flex-wrap gap-x-6 text-sm">
            {SMALL_PRINT.map(({ href, key }) => (
              <Link key={href} href={href} className={LINK}>
                {t(key)}
              </Link>
            ))}
            <FeedbackLink className={LINK} />
            <a href={`mailto:${CONTACT.email}`} className={LINK}>
              {CONTACT.email}
            </a>
          </nav>
          <div className="-ml-2 flex items-center lg:ml-0">
            <LocaleSwitcher openUpward />
            <ThemeToggle />
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-text-tertiary">
          &copy; {new Date().getFullYear()} {ORG.name}. {t('allRightsReserved')}.{' '}
          {tCookies('description')}
        </p>
      </div>

      <p className="ui-footer-name" aria-hidden="true">
        {ORG.name}
      </p>
    </footer>
  );
}
