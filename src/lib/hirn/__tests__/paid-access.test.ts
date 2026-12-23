import { beforeEach, describe, expect, it, vi } from 'vitest';

function makeChain(result: unknown = []) {
  const resolved = Promise.resolve(result);
  const chain: Record<string, unknown> = {};
  for (const m of ['select', 'from', 'where', 'limit']) {
    chain[m] = vi.fn().mockReturnValue(chain);
  }
  chain.then = (resolved as Promise<unknown>).then.bind(resolved);
  chain.catch = (resolved as Promise<unknown>).catch.bind(resolved);
  chain.finally = (resolved as Promise<unknown>).finally.bind(resolved);
  return chain;
}

const mockDbSelect = vi.fn((..._args: unknown[]) => makeChain([]));

vi.mock('@/db', () => ({
  db: {
    select: (...args: unknown[]) => mockDbSelect(...args),
  },
}));

vi.mock('@/db/schema', () => ({
  users: {
    id: 'u_id',
    isMember: 'u_isMember',
    memberPaidUntil: 'u_memberPaidUntil',
  },
}));

vi.mock('drizzle-orm', () => ({
  eq: vi.fn(() => 'eq'),
}));

import { callerMayUsePaidHirn } from '../paid-access';

describe('callerMayUsePaidHirn', () => {
  beforeEach(() => {
    mockDbSelect.mockReset();
  });

  it('refuses signed-out share viewers without a database read', async () => {
    await expect(callerMayUsePaidHirn(undefined)).resolves.toBe(false);
    expect(mockDbSelect).not.toHaveBeenCalled();
  });

  it('refuses a signed-in user who is not a paying member', async () => {
    mockDbSelect.mockImplementation(() =>
      makeChain([{ isMember: false, memberPaidUntil: '2099-01-01T00:00:00.000Z' }]),
    );
    await expect(callerMayUsePaidHirn('user-1')).resolves.toBe(false);
  });

  it('refuses a member whose paid-until date has passed', async () => {
    mockDbSelect.mockImplementation(() =>
      makeChain([{ isMember: true, memberPaidUntil: '2020-01-01T00:00:00.000Z' }]),
    );
    await expect(callerMayUsePaidHirn('user-1')).resolves.toBe(false);
  });

  it('allows a member whose paid-until date is in the future', async () => {
    mockDbSelect.mockImplementation(() =>
      makeChain([{ isMember: true, memberPaidUntil: '2099-01-01T00:00:00.000Z' }]),
    );
    await expect(callerMayUsePaidHirn('member-1')).resolves.toBe(true);
  });
});
