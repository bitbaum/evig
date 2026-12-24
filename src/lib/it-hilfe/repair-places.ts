/** What OpenStreetMap says a place is: it repairs, it helps you repair, or it sells computers. */
export const REPAIR_PLACE_KINDS = ['repair', 'cafe', 'shop'] as const;
export type RepairPlaceKind = (typeof REPAIR_PLACE_KINDS)[number];

export interface RepairPlace {
  id: string;
  name: string;
  kind: RepairPlaceKind;
  lat: number;
  lng: number;
  street?: string;
  zip?: string;
  city: string;
  phone?: string;
  web?: string;
}

/** Case and accents do not matter: «zurich» finds Zürich. */
function plain(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/** Places that match every word of the search, those that repair first. */
export function findRepairPlaces(
  places: readonly RepairPlace[],
  search: string,
  kind: RepairPlaceKind | '',
): RepairPlace[] {
  const words = plain(search).split(/\s+/).filter(Boolean);
  return places
    .filter((place) => {
      if (kind && place.kind !== kind) return false;
      const text = plain(`${place.name} ${place.street ?? ''} ${place.zip ?? ''} ${place.city}`);
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => REPAIR_PLACE_KINDS.indexOf(a.kind) - REPAIR_PLACE_KINDS.indexOf(b.kind));
}
