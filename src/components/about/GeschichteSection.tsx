/**
 * Origin Story Section — why evig exists.
 *
 * evig is a 2026 spin-off, not a 20-year-old organisation. This section names
 * and honours the org evig grew out of — Revamp-IT, the Zürich circular-IT
 * non-profit (link + facts from {@link ORG_ORIGIN}). Their "since 2003" history
 * is theirs, told as theirs; evig claims no track record it hasn't earned and
 * carries NO achievement timeline or invented metrics of its own. When evig has
 * real, verifiable numbers, add them from the org-numbers SSOT — not before.
 */

'use client';

import { useTranslations } from 'next-intl';
import Heading from '@/components/ui/Heading';
import { ORG, ORG_ORIGIN } from '@/config/org';
import { Section } from '@/components/layout/Section';

export default function GeschichteSection() {
  const t = useTranslations('components.geschichteSection');
  const foundingParams = { orgName: ORG.name, foundingYear: ORG.foundingYear };

  return (
    <Section density="spacious" tone="tinted" contained={false}>
      <div className="ui-public-column ui-public-measure">
        <Heading level={2} className="ui-public-display-lg">
          {t('founding.title', foundingParams)}
        </Heading>
        <p className="ui-public-section-lede mt-6">{t('founding.subtitle')}</p>
        <div className="mt-10 max-w-3xl space-y-6 text-lg leading-relaxed text-text-secondary">
          <p>
            {t.rich('founding.p1', {
              ...foundingParams,
              a: (chunks) => (
                <a
                  href={ORG_ORIGIN.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-action underline underline-offset-2"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
          <p>{t('founding.p2', foundingParams)}</p>
          <p>{t('founding.p3', foundingParams)}</p>
        </div>
      </div>
    </Section>
  );
}
