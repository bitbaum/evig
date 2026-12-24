import { getFormatter, getTranslations } from 'next-intl/server';
import { RepairPlaces } from '@/components/it-hilfe/RepairPlaces';
import data from '@/data/repair-places.json';
import type { RepairPlace } from '@/lib/it-hilfe/repair-places';
import ITHilfeHubClient from './ITHilfeHubClient';

export default async function ITHilfeHubPage() {
  const [t, format] = await Promise.all([getTranslations('itHelp.places'), getFormatter()]);
  return (
    <ITHilfeHubClient>
      <section id="places" className="py-12 sm:py-16" aria-labelledby="places-title">
        <div className="ui-public-column">
          <h2 id="places-title" className="ui-public-display-md">
            {t('title')}
          </h2>
          <p className="ui-public-section-lede mt-4 max-w-2xl">{t('lede')}</p>
          <RepairPlaces places={data.places as RepairPlace[]} />
          <p className="mt-6 max-w-3xl text-sm text-text-tertiary">
            {t.rich('source', {
              date: format.dateTime(new Date(data.asOf), { dateStyle: 'long' }),
              link: (text) => (
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-text-primary"
                >
                  {text}
                </a>
              ),
            })}
          </p>
        </div>
      </section>
    </ITHilfeHubClient>
  );
}
