import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LineList } from '@/components/layout/LineList';
import { PageHero } from '@/components/layout/PageHero';
import { Section } from '@/components/layout/Section';
import { DISTROS, type DistroId } from '@/config/linux';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

const WAYS = [
  { id: 'guides', href: ROUTES.public.openSourceSolutions },
  { id: 'blog', href: ROUTES.public.blog },
  { id: 'workshops', href: ROUTES.public.workshops },
  { id: 'resources', href: '#ressourcen' },
] as const;

const PROGRAMS = [
  { id: 'libreoffice', name: 'LibreOffice', href: 'https://www.libreoffice.org' },
  { id: 'firefox', name: 'Firefox', href: 'https://www.mozilla.org/firefox/' },
  { id: 'thunderbird', name: 'Thunderbird', href: 'https://www.thunderbird.net/' },
  { id: 'gimp', name: 'GIMP', href: 'https://www.gimp.org/' },
  { id: 'inkscape', name: 'Inkscape', href: 'https://inkscape.org/' },
  { id: 'blender', name: 'Blender', href: 'https://www.blender.org/' },
] as const;

const DOCUMENTATION = [
  { id: 'archWiki', name: 'Arch Linux Wiki', href: 'https://wiki.archlinux.org/' },
  { id: 'linuxFoundation', name: 'Linux Foundation', href: 'https://www.linuxfoundation.org/' },
  { id: 'gnu', name: 'GNU', href: 'https://www.gnu.org/' },
] as const;

const DISTRO_TEXT = {
  mint: 'linuxMint',
  ubuntu: 'ubuntu',
  fedora: 'fedora',
  debian: 'debian',
  mx: 'mxLinux',
} as const satisfies Partial<Record<DistroId, string>>;

interface Resource {
  name: string;
  href: string;
  description: string;
}

function Resources({ title, items }: { title: string; items: Resource[] }) {
  return (
    <div className="mt-14">
      <h3 className="ui-public-card-title">{title}</h3>
      <ul className="mt-5 grid gap-x-10 border-t border-subtle md:grid-cols-2 lg:grid-cols-3">
        {items.map(({ name, href, description }) => (
          <li key={name} className="border-b border-subtle">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group block py-5 text-text-secondary"
            >
              <span className="font-medium text-text-primary transition-colors group-hover:text-action">
                {name}
              </span>
              <span className="mt-1 block text-sm">{description}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'knowhow' });
  const title = t('meta.title');
  const description = t('meta.description');
  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
  };
}

export default async function KnowhowPage() {
  const t = await getTranslations('knowhow');

  return (
    <>
      <PageHero
        picture="/home/knowledge.webp"
        title={t('hero.title')}
        subtitle={t('hero.subtitle')}
      />

      <section className="ui-public-column py-20 sm:py-28">
        <LineList
          items={WAYS.map(({ id, href }) => ({
            id,
            title: t(`sections.${id}.title`),
            body: t(`sections.${id}.description`),
            link: { href, label: t(`sections.${id}.cta`) },
          }))}
        />
      </section>

      <Section id="ressourcen" density="spacious" tone="tinted" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg">{t('curatedResources')}</h2>
          <Resources
            title={t('openSourceSoftware')}
            items={PROGRAMS.map(({ id, name, href }) => ({
              name,
              href,
              description: t(`resources.openSource.${id}`),
            }))}
          />
          <Resources
            title={t('linuxDistros')}
            items={DISTROS.flatMap(({ id, name, website }) =>
              id === 'tlonix'
                ? []
                : [
                    {
                      name,
                      href: website,
                      description: t(`resources.linux.${DISTRO_TEXT[id]}`),
                    },
                  ],
            )}
          />
          <Resources
            title={t('externalDocs')}
            items={DOCUMENTATION.map(({ id, name, href }) => ({
              name,
              href,
              description: t(`resources.documentation.${id}`),
            }))}
          />
        </div>
      </Section>

      <Section density="spacious" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg">{t('cta.title')}</h2>
          <p className="ui-public-section-lede mt-6">{t('cta.description')}</p>
          <div className="ui-public-cta-row">
            <Link href={ROUTES.public.contact} className="ui-public-cta">
              {t('cta.button')}
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
