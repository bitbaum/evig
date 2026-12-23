import { describe, expect, it, vi } from 'vitest';

vi.mock('@/db', () => ({ db: {} }));

import { toUsageFacts } from '../usage';

describe('toUsageFacts', () => {
  it('names how people came, sets the team apart and keeps acts without an account', () => {
    const person = { name: null, email: null, joined: '2026-12-01T00:00:00Z' };
    const facts = toUsageFacts(
      [
        { id: 'team', way: 'password', team: true, ...person },
        { id: 'ada', way: 'orangecat', team: null, ...person },
      ],
      [{ actor: null, day: '2026-12-20', what: 'donation', times: 2 }],
      (key) => key,
    );
    expect(facts.team).toEqual(['team']);
    expect(facts.people.map((p) => p.via)).toEqual(['via.password', 'OrangeCat']);
    expect(facts.use).toEqual([{ actor: null, day: '2026-12-20', what: 'did.donation', times: 2 }]);
  });
});
