import { Eyebrow } from '@/components/ui/Eyebrow';
import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import { Section } from '@/components/layout/Section';

export async function CTASection() {
  const t = await getTranslations('services.webDesign.cta');
  const tEye = await getTranslations('common.eyebrows');

  return (
    <Section density="spacious" contained={false}>
      <div className="ui-public-column ui-public-measure">
        <Eyebrow as="div">{tEye('ready')}</Eyebrow>
        <h2 className="ui-public-display-lg mt-4">{t('title')}</h2>
        <p className="ui-public-section-lede mt-6">{t('subtitle')}</p>
        <div className="ui-public-cta-row mt-10">
          <Link href="/contact" className="ui-public-cta">
            {t('startProject')}
          </Link>
          <Link href="/services" className="ui-public-cta-ghost">
            {t('allServices')}
          </Link>
        </div>
      </div>
    </Section>
  );
}
