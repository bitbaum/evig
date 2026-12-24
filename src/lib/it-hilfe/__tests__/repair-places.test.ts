import data from '@/data/repair-places.json';
import { findRepairPlaces, REPAIR_PLACE_KINDS, type RepairPlace } from '../repair-places';

const places = data.places as RepairPlace[];

describe('repair places', () => {
  it('are in Switzerland, named, located and of a known kind', () => {
    expect(places.length).toBeGreaterThan(200);
    for (const place of places) {
      expect(place.name && place.city).toBeTruthy();
      expect(REPAIR_PLACE_KINDS).toContain(place.kind);
      expect(place.lat).toBeGreaterThan(45.8);
      expect(place.lat).toBeLessThan(47.9);
      expect(place.lng).toBeGreaterThan(5.9);
      expect(place.lng).toBeLessThan(10.6);
      if (place.web) expect(place.web).toMatch(/^https?:\/\//);
    }
    expect(new Set(places.map(({ id }) => id)).size).toBe(places.length);
  });

  it('are found without umlauts, by every word, those that repair first', () => {
    const found = findRepairPlaces(places, 'zurich', '');
    expect(found.length).toBeGreaterThan(10);
    expect(findRepairPlaces(places, 'Zürich', '')).toEqual(found);
    expect(found[0].kind).toBe('repair');
    expect(findRepairPlaces(places, 'zurich', 'cafe').every((p) => p.kind === 'cafe')).toBe(true);
    expect(findRepairPlaces(places, 'nowhere at all', '')).toEqual([]);
  });
});
