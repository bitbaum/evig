'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Globe, MapPin, Phone, Search } from 'lucide-react';
import LeafletMap from '@/components/map/LeafletMap';
import { FilterPill } from '@/components/marketplace/FilterPill';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  findRepairPlaces,
  REPAIR_PLACE_KINDS,
  type RepairPlace,
  type RepairPlaceKind,
} from '@/lib/it-hilfe/repair-places';

const STEP = 8;

const addressOf = ({ street, zip, city }: RepairPlace) =>
  [street, [zip, city].filter(Boolean).join(' ')].filter(Boolean).join(', ');

const wayTo = ({ lat, lng }: RepairPlace) =>
  `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`;

/** Every repair shop, repair café and computer shop in Switzerland, to search and to see. */
export function RepairPlaces({ places }: { places: RepairPlace[] }) {
  const t = useTranslations('itHelp.places');
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<RepairPlaceKind | ''>('');
  const [shown, setShown] = useState(STEP);
  const [selected, setSelected] = useState<string | null>(null);

  const found = useMemo(() => findRepairPlaces(places, search, kind), [places, search, kind]);
  const markers = useMemo(
    () =>
      found.map((place) => ({
        id: place.id,
        lat: place.lat,
        lng: place.lng,
        label: place.name,
        description: addressOf(place),
        type: 'place' as const,
      })),
    [found],
  );
  // A place picked on the map comes to the top of the list.
  const picked = found.find(({ id }) => id === selected);
  const list = picked ? [picked, ...found.filter((place) => place !== picked)] : found;

  const narrow = (change: () => void) => {
    change();
    setShown(STEP);
    setSelected(null);
  };

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
      <div className="min-w-0">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => narrow(() => setSearch(event.target.value))}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchLabel')}
            className="h-12 rounded-full pl-11"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t('kindLabel')}>
          {(['', ...REPAIR_PLACE_KINDS] as const).map((value) => (
            <FilterPill
              key={value || 'all'}
              active={kind === value}
              onClick={() => narrow(() => setKind(value))}
              className="min-h-11 px-4"
            >
              {t(`kinds.${value || 'all'}`)}
            </FilterPill>
          ))}
        </div>
        <p className="mt-6 tabular-nums text-text-tertiary" aria-live="polite">
          {t('found', { count: found.length })}
        </p>

        <ul className="mt-2 divide-y divide-subtle border-y border-subtle empty:hidden">
          {list.slice(0, shown).map((place) => (
            <li key={place.id} className="py-4" aria-current={place === picked || undefined}>
              <p className="font-medium text-text-primary">{place.name}</p>
              <p className="mt-1 text-sm text-text-tertiary">
                {t(`kindOne.${place.kind}`)} · {addressOf(place)}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-5">
                {place.phone && (
                  <a
                    href={`tel:${place.phone.replace(/[^+\d]/g, '')}`}
                    className="inline-flex min-h-11 items-center gap-2 text-sm text-text-secondary hover:text-action"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    {t('call')}
                  </a>
                )}
                {place.web && (
                  <a
                    href={place.web}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex min-h-11 items-center gap-2 text-sm text-text-secondary hover:text-action"
                  >
                    <Globe className="h-4 w-4" aria-hidden="true" />
                    {t('website')}
                  </a>
                )}
                <a
                  href={wayTo(place)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-sm text-text-secondary hover:text-action"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {t('map')}
                </a>
              </div>
            </li>
          ))}
        </ul>
        {found.length > shown && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setShown((count) => count + STEP * 2)}
            className="mt-6 min-h-11 rounded-full"
          >
            {t('more')}
          </Button>
        )}
      </div>
      <div className="relative isolate order-first h-[22rem] overflow-hidden rounded-3xl lg:sticky lg:top-24 lg:order-none lg:h-[40rem]">
        <LeafletMap markers={markers} onSelect={setSelected} zoom={8} className="h-full" />
      </div>
    </div>
  );
}
