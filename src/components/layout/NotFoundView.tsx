import { getTranslations } from 'next-intl/server';
import { PictureSection } from '@/components/home/PictureSection';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

/** Lost in space, with ways back. */
export default async function NotFoundView() {
  const t = await getTranslations('notFound');
  const tItems = await getTranslations('nav.items');
  return (
    <PictureSection
      src="/home/everyone.webp"
      side="right"
      level={1}
      underHeader={false}
      title={t('title')}
    >
      <p className="mt-6 text-lg text-text-secondary">{t('description')}</p>
      <div className="ui-public-cta-row">
        <Link href="/" className="ui-public-cta">
          {t('goHome')}
        </Link>
        <Link href={ROUTES.public.marketplace} className="ui-public-cta-ghost">
          {tItems('buyDevices')}
        </Link>
      </div>
    </PictureSection>
  );
}
