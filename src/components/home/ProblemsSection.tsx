import { getTranslations } from 'next-intl/server';
import { Section } from '@/components/layout/Section';
import { ProblemTabs } from '@/components/home/ProblemTabs';
import { Link } from '@/i18n/navigation';
import { PROBLEM_SCALES, PROBLEMS_CTA } from '@/config/problems-we-solve';

/**
 * "Was es löst": concrete problems, for one person and for everyone. The
 * problem is what you read; what evig does about it opens on a tap, with the
 * page where you do it.
 * Structure: config/problems-we-solve.ts. Strings: `problems.*` in messages.
 */
export async function ProblemsSection() {
  const t = await getTranslations('problems');

  return (
    <Section density="spacious" contained={false} aria-labelledby="problems-heading">
      <div className="ui-public-column">
        <h2 id="problems-heading" className="ui-public-display-lg max-w-[16ch]">
          {t('heading')}
        </h2>

        <ProblemTabs
          label={t('heading')}
          groups={PROBLEM_SCALES.map((scale) => ({
            id: scale.id,
            title: t(`scales.${scale.id}.title` as never),
            content: scale.items.map((item) => (
              <details key={item.id} name={`problems-${scale.id}`} className="ui-public-disclosure">
                <summary>
                  <span>{t(`items.${item.id}.problem` as never)}</span>
                </summary>
                <div className="max-w-2xl pb-8">
                  <p className="text-base leading-relaxed text-text-secondary sm:text-lg">
                    {t(`items.${item.id}.solution` as never)}
                  </p>
                  <Link href={item.href} className="ui-public-link mt-3">
                    {t(`items.${item.id}.cta` as never)}
                  </Link>
                </div>
              </details>
            )),
          }))}
        />

        <p className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-1 text-text-tertiary">
          {t('cta.heading')}
          <Link href={PROBLEMS_CTA.primary} className="ui-public-link">
            {t('cta.primary')}
          </Link>
          <Link href={PROBLEMS_CTA.secondary} className="ui-public-link">
            {t('cta.secondary')}
          </Link>
        </p>
      </div>
    </Section>
  );
}
