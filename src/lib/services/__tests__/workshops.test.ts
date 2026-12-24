import { describe, expect, it, vi } from 'vitest';

vi.mock('@/db', () => ({ db: {} }));

import { freeWorkshopSlug } from '../workshops';

/** Answers "is this address taken?" once per entry. */
const asked = (...taken: boolean[]) => {
  const limit = vi.fn(async () => (taken.shift() ? [{ id: 'other' }] : []));
  const tx = { select: () => ({ from: () => ({ where: () => ({ limit }) }) }) };
  return tx as unknown as Parameters<typeof freeWorkshopSlug>[0];
};

describe('freeWorkshopSlug', () => {
  it('is the title, readable', async () => {
    expect(await freeWorkshopSlug(asked(false), 'KI & Töpfern')).toBe('ki-toepfern');
  });

  it('counts up while the address is taken', async () => {
    expect(await freeWorkshopSlug(asked(true, true, false), 'KI im Team')).toBe('ki-im-team-3');
  });
});
