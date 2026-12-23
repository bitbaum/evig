import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ORG, BASE_REGION, CONTACT } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { SiliconLattice } from '@/components/public/SiliconLattice';

export default async function AboutContent() {
  const t = await getTranslations('about');

  return (
    <main className="public-page">
      <section className="public-hero">
        <div className="public-hero-inner">
          <p className="public-eyebrow">{t('hero.eyebrow')}</p>
          <h1 className="public-display">{t('hero.title')}</h1>
          <p className="public-lede">{t('hero.subtitle')}</p>
          <Link href={ROUTES.public.machines} className="public-cta">
            {t('hero.cta')}
          </Link>
        </div>
      </section>

      <section className="public-section public-about-lattice">
        <SiliconLattice />
        <h2 className="public-heading">{t('mission.title')}</h2>
        <p className="public-lede">{t('mission.body')}</p>
      </section>

      <section className="public-section">
        <h2 className="public-heading">{t('org.title')}</h2>
        <p className="public-lede">
          {t('org.body', {
            name: ORG.name,
            form: ORG.legalForm,
            place: BASE_REGION.full,
            year: ORG.foundingYear,
          })}
        </p>
        <p className="public-body">{t('org.person')}</p>
        <p className="public-body">
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </p>
      </section>

      <section className="public-section">
        <h2 className="public-heading">{t('membership.title')}</h2>
        <p className="public-lede">{t('membership.body')}</p>
        <Link href={ROUTES.public.mitgliedWerden} className="public-text-link">
          {t('membership.cta')}
        </Link>
      </section>
    </main>
  );
}
