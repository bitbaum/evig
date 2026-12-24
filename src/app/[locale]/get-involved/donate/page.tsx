import { Eyebrow } from '@/components/ui/Eyebrow';
import React from 'react';
import { Metadata } from 'next';
import { ArrowDown } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { NewsletterSignup } from '@/components/community/NewsletterSignup';
import { PictureSection } from '@/components/home/PictureSection';
import { DropoffForm } from '@/components/donate/DropoffForm';
import { CopyButton } from '@/components/community/CopyButton';
import { Section } from '@/components/layout/Section';
import { BANK, CONTACT, BASE_REGION, ORG, EXTERNAL_LINKS } from '@/config/org';
import { DONATION_TIER_AMOUNTS } from '@/config/donations';
import { ROUTES } from '@/config/routes';
import { getTranslations } from 'next-intl/server';

interface DonatePageProps {
  params: Promise<{ locale: string }>;
}

// Bypass page cache so payment reference always shows the current month
export const revalidate = 0;

export async function generateMetadata({ params }: DonatePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'donate' });
  const title = `${t('meta.title')} | ${ORG.name}`;
  const description = t('meta.description');
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, type: 'website' },
  };
}

const TIER_AMOUNTS = DONATION_TIER_AMOUNTS;

export default async function DonatePage({ params }: DonatePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'donate' });
  const tSupport = await getTranslations({ locale, namespace: 'support' });

  // evig is still being founded and has no account yet: never show empty bank fields.
  const hasBank = Boolean(BANK.iban);

  const now = new Date();
  const monthName = new Intl.DateTimeFormat(locale, { month: 'long' }).format(now);
  const verwendungszweck = t('purposeTemplate', {
    orgName: ORG.name,
    month: monthName,
    year: now.getFullYear(),
  });

  const tierItems = t.raw('tiers.items') as Array<{ title: string; description: string }>;

  return (
    <div className="bg-canvas">
      {/* ── Hero — brand promise, no fabricated stats ─────────────── */}
      <section className="ui-public-hero-fold">
        <div className="max-w-5xl">
          <div className="ui-public-hero-badge">{t('hero.positioning')}</div>
          <h1 className="ui-public-hero-title">
            {t('hero.title')}
            <br />
            <span className="text-text-tertiary">{t('hero.titleSecondary')}</span>
          </h1>
          <p className="ui-public-hero-lede">{t('hero.lede')}</p>
          {hasBank && <p className="ui-public-hero-sublede">{t('hero.sublede')}</p>}

          <div className="ui-public-cta-row">
            {hasBank && (
              <a href="#bankueberweisung" className="ui-public-cta inline-flex items-center gap-2">
                {t('hero.ctaMoney')} <ArrowDown className="h-4 w-4" />
              </a>
            )}
            <a href="#geraete" className="ui-public-cta-ghost inline-flex items-center gap-2">
              {t('hero.ctaDevice')} <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ── Two paths ribbon ──────────────────────────────────────── */}
      <Section density="spacious" tone="tinted" contained={false}>
        <div className="ui-public-column">
          <div className="grid gap-x-16 gap-y-20 md:grid-cols-2">
            <div>
              <Eyebrow as="div">{t('paths.money.eyebrow')}</Eyebrow>
              <h3 className="ui-public-display-md mt-3">
                {hasBank ? t('paths.money.title') : t('hero.ctaMoney')}
              </h3>
              <p className="ui-public-section-lede mt-6">
                {hasBank ? t('paths.money.body') : t('noAccount')}
              </p>
              {!hasBank && (
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="ui-public-card-meta mt-4 inline-flex"
                >
                  {CONTACT.email}
                </a>
              )}
            </div>
            <div>
              <Eyebrow as="div">{t('paths.device.eyebrow')}</Eyebrow>
              <h3 className="ui-public-display-md mt-3">{t('paths.device.title')}</h3>
              <p className="ui-public-section-lede mt-6">{t('paths.device.body')}</p>
            </div>
          </div>
        </div>
      </Section>

      <PictureSection src="/home/reach.webp" side="right" title={t('accelerate.title')}>
        <p className="ui-public-section-lede mt-6">{t('accelerate.body')}</p>
        <p className="mt-6 text-text-secondary">{t('accelerate.bitcoin')}</p>
        <a href={`mailto:${CONTACT.email}`} className="ui-public-cta mt-10 inline-flex">
          {t('accelerate.cta')}
        </a>
      </PictureSection>

      {hasBank && (
        <>
          {/* ── Impact tiers — text-only cards ────────────────────────── */}
          <Section density="spacious" contained={false}>
            <div className="ui-public-column">
              <div className="max-w-2xl">
                <Eyebrow as="div">{t('tiers.eyebrow')}</Eyebrow>
                <h2 className="ui-public-display-lg mt-4">{t('tiers.heading')}</h2>
              </div>

              <div className="mt-14 grid gap-4 md:grid-cols-3">
                {tierItems.map((tier, index) => (
                  <article key={index} className="ui-public-card">
                    <div className="ui-public-card-label font-mono tabular-nums">
                      CHF {TIER_AMOUNTS[index]}
                    </div>
                    <h3 className="ui-public-card-title">{tier.title}</h3>
                    <p className="ui-public-card-body">{tier.description}</p>
                    <a
                      href="#bankueberweisung"
                      className="ui-public-card-meta inline-flex items-center gap-1 hover:text-text-primary transition-colors"
                    >
                      {t('tiers.cta')} →
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </Section>

          {/* ── Bank transfer — clean utility block ────────────────────── */}
          <Section
            id="bankueberweisung"
            density="spacious"
            tone="tinted"
            contained={false}
            className="scroll-mt-8"
          >
            <div className="ui-public-column ui-public-measure">
              <Eyebrow as="div">{t('transfer.eyebrow')}</Eyebrow>
              <h2 className="ui-public-display-md mt-3">{t('transfer.heading')}</h2>
              <p className="ui-public-section-lede mt-4">{t('transfer.intro')}</p>

              <div className="mt-10 rounded-lg border bg-surface-base p-6 sm:p-8 space-y-5">
                {[
                  {
                    label: t('transfer.recipientLabel'),
                    value: BANK.accountHolder,
                    mono: false,
                    extra: undefined as string | undefined,
                  },
                  {
                    label: t('transfer.ibanLabel'),
                    value: BANK.iban,
                    mono: true,
                    extra: undefined as string | undefined,
                  },
                  {
                    label: t('transfer.bankLabel'),
                    value: BANK.name,
                    mono: false,
                    extra: BANK.bic as string | undefined,
                  },
                  {
                    label: t('transfer.purposeLabel'),
                    value: verwendungszweck,
                    mono: false,
                    extra: undefined as string | undefined,
                  },
                ].map((row) => (
                  <div key={row.label} className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <Eyebrow className="mb-1">{row.label}</Eyebrow>
                      <p
                        className={`text-sm font-semibold text-text-primary break-all ${row.mono ? 'font-mono' : ''}`}
                      >
                        {row.value}
                      </p>
                      {row.extra && (
                        <p className="text-xs text-text-tertiary mt-1 font-mono">BIC {row.extra}</p>
                      )}
                    </div>
                    <CopyButton value={row.value} label={t('transfer.copyBtn')} />
                  </div>
                ))}
              </div>
            </div>
          </Section>
        </>
      )}

      {/* ── Device donation — text-only ───────────────────────────── */}
      <Section id="geraete" density="spacious" contained={false} className="scroll-mt-8">
        <div className="ui-public-column ui-public-measure">
          <Eyebrow as="div">{t('devices.eyebrow')}</Eyebrow>
          <h2 className="ui-public-display-md mt-3">{t('devices.heading')}</h2>
          <p className="ui-public-section-lede mt-4">{t('devices.intro')}</p>

          <div className="ui-public-body-lg mt-10 space-y-8 text-left">
            <div>
              <div className="ui-public-prose-strong">{t('devices.acceptLabel')}</div>
              <p className="ui-public-prose-muted mt-2">{t('devices.acceptText')}</p>
            </div>
            <div>
              <div className="ui-public-prose-strong">{t('devices.notAcceptLabel')}</div>
              <p className="ui-public-prose-muted mt-2">{t('devices.notAcceptText')}</p>
            </div>
            <div>
              <div className="ui-public-prose-strong">{t('devices.prepLabel')}</div>
              <p className="ui-public-prose-muted mt-2">{t('devices.prepText')}</p>
            </div>
          </div>

          <div className="mt-10 rounded-lg border bg-surface-base p-6 sm:p-8">
            <p className="text-sm font-semibold text-text-primary">{ORG.name}</p>
            <p className="text-sm text-text-secondary">{BASE_REGION.full}</p>
            <a
              href={`mailto:${CONTACT.email}`}
              className="ui-public-card-meta mt-4 inline-flex items-center gap-1 hover:text-text-primary transition-colors"
            >
              {t('devices.questionsLink')}
            </a>
          </div>
        </div>
      </Section>

      {/* ── Drop-off form ──────────────────────────────────────────── */}
      <Section
        id="anmeldung"
        density="spacious"
        tone="tinted"
        contained={false}
        className="scroll-mt-8"
      >
        <div className="ui-public-column ui-public-measure">
          <Eyebrow as="div">{t('dropoff.eyebrow')}</Eyebrow>
          <h2 className="ui-public-display-md mt-3">{t('dropoff.heading')}</h2>
          <p className="ui-public-section-lede mt-4">{t('dropoff.intro')}</p>

          <div className="mt-10 rounded-lg border bg-surface-base p-6 sm:p-8">
            <DropoffForm />
          </div>
        </div>
      </Section>

      {/* ── More ways to support (consolidated from the former /support) ── */}
      <Section density="spacious" contained={false}>
        <div className="ui-public-column ui-public-measure">
          <div className="max-w-2xl">
            <Eyebrow as="div">{tSupport('otherWays.title').toUpperCase()}</Eyebrow>
            <h2 className="ui-public-display-md mt-4">{tSupport('otherWays.title')}</h2>
          </div>

          {/* Two donation buttons stood here, hardcoded to ko-fi.com/revampit
              and github.com/sponsors/revampit. On evig's own donate page they
              sent money to a DIFFERENT organisation — the one evig span out
              of. evig has no Ko-fi and no GitHub Sponsors account, so there is
              nothing to repoint them at; the honest options were "remove" or
              "collect donations for someone else". The bank transfer above and
              the device donation below are evig's real paths. */}

          <div className="ui-public-cta-row">
            <a
              href={EXTERNAL_LINKS.sourceCode}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-public-cta-ghost"
            >
              {tSupport('otherWays.contributeCode')}
            </a>
            <Link href={ROUTES.public.blog} className="ui-public-cta-ghost">
              {tSupport('otherWays.shareArticle')}
            </Link>
          </div>
        </div>
      </Section>

      {/* ── Newsletter ─────────────────────────────────────────────── */}
      <Section density="spacious" contained={false}>
        <div className="ui-public-column ui-public-measure">
          <NewsletterSignup
            title={t('newsletter.title')}
            description={t('newsletter.description')}
            source="donate-page"
          />
        </div>
      </Section>
    </div>
  );
}
