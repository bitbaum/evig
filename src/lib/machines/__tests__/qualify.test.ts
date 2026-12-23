import { describe, expect, it } from 'vitest';
import { qualifiesAsMachine, tlonixOfferFor } from '../qualify';
import { listingTrustState } from '../trust';

const base = {
  category: '10',
  is_revampit: true,
  status: 'active',
  brand: 'Dell',
  model: 'Latitude 5420',
  title: 'Dell Latitude 5420',
  specs: [
    { key: 'RAM', value: '16 GB' },
    { key: 'Year', value: '2021' },
    { key: 'Storage', value: '512 GB SSD' },
  ],
};

describe('qualifiesAsMachine', () => {
  it('accepts a tested business laptop that meets the pilot spec', () => {
    expect(qualifiesAsMachine(base)).toBe(true);
  });

  it('rejects community listings, printers, and machines below the pilot spec', () => {
    expect(qualifiesAsMachine({ ...base, is_revampit: false })).toBe(false);
    expect(qualifiesAsMachine({ ...base, category: '60' })).toBe(false);
    expect(
      qualifiesAsMachine({
        ...base,
        specs: [
          { key: 'RAM', value: '8 GB' },
          { key: 'Year', value: '2021' },
          { key: 'Storage', value: '512 GB SSD' },
        ],
      }),
    ).toBe(false);
    expect(
      qualifiesAsMachine({
        ...base,
        specs: [
          { key: 'RAM', value: '16 GB' },
          { key: 'Year', value: '2014' },
          { key: 'Storage', value: '512 GB SSD' },
        ],
      }),
    ).toBe(false);
    expect(qualifiesAsMachine({ ...base, specs: [] })).toBe(false);
  });
});

describe('tlonixOfferFor', () => {
  it('names Tlonix only on the tested Latitude 5420, and marks the E7470 as next', () => {
    expect(tlonixOfferFor(base)).toBe('tested');
    expect(tlonixOfferFor({ ...base, model: 'Latitude E7470', title: 'Dell Latitude E7470' })).toBe(
      'next',
    );
    expect(tlonixOfferFor({ ...base, model: 'ThinkPad T480', title: 'Lenovo ThinkPad T480' })).toBe(
      'none',
    );
  });
});

describe('listingTrustState', () => {
  it('returns one state, never checked and unchecked together', () => {
    expect(listingTrustState({ is_revampit: true, verified_at: '2026-01-01' })).toBe('checked');
    expect(listingTrustState({ is_revampit: true, verified_at: null })).toBe('unchecked');
    expect(listingTrustState({ is_revampit: false, verified_at: '2026-01-01' })).toBe('community');
  });
});
