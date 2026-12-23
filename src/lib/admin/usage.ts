/**
 * Wer ein Konto hat und was damit gemacht wird, für «Nutzung» (@bitbaum/adminkit/numbers).
 * Counted from rows evig keeps for its own work: no tracker, and never a word
 * of what somebody wrote.
 */
import { sql } from 'drizzle-orm';
import type { UsageFacts } from '@bitbaum/adminkit/numbers';
import { db } from '@/db';

type PersonRow = {
  id: string;
  name: string | null;
  email: string | null;
  joined: string | null;
  team: boolean | null;
  way: string;
};
type ActRow = { actor: string | null; day: string; what: string; times: number };

const WAYS: Readonly<Record<string, string>> = {
  orangecat: 'OrangeCat',
  google: 'Google',
  github: 'GitHub',
  password: 'Passwort',
  link: 'E-Mail-Link',
};

/** The rows as adminkit's facts. Pure, so the shape is tested without a database. */
export function toUsageFacts(people: readonly PersonRow[], acts: readonly ActRow[]): UsageFacts {
  return {
    people: people.map((p) => ({
      id: p.id,
      joined: new Date(p.joined ?? 0),
      via: WAYS[p.way] ?? p.way,
      name: p.name,
      email: p.email,
    })),
    use: acts.map((a) => ({ actor: a.actor, day: a.day, what: a.what, times: Number(a.times) })),
    team: people.filter((p) => p.team).map((p) => p.id),
  };
}

export async function loadUsageFacts(): Promise<UsageFacts> {
  const [people, acts] = await Promise.all([
    db.execute<PersonRow>(sql`
      select u.id::text as id, u.name, u.email, u."createdAt" as joined,
             (coalesce(u.is_staff, false) or coalesce(u.is_super_admin, false)) as team,
             coalesce(
               (select min(a.provider) from accounts a where a."userId" = u.id),
               case when u.password_hash is not null then 'password' else 'link' end) as way
        from users u`),
    db.execute<ActRow>(sql`
      select actor::text as actor, to_char(at at time zone 'Europe/Zurich', 'YYYY-MM-DD') as day,
             what, count(*)::int as times
        from (
          select user_id as actor, created_at as at, 'Termin gebucht' as what from service_appointments
          union all select user_id, created_at, 'Für einen Workshop angemeldet' from workshop_registrations
          union all select user_id, created_at, 'Workshop vorgeschlagen' from workshop_proposals
          union all select requester_id, created_at, 'IT-Hilfe angefragt' from it_hilfe_requests
          union all select seller_id, created_at, 'Inserat erstellt' from listings
          union all select buyer_id, created_at, 'Auf dem Marktplatz bestellt' from marketplace_orders
          union all select user_id, created_at, 'Gespendet' from donations
          union all select sender_id, created_at, 'Nachricht geschrieben' from messages
          union all select user_id, created_at, 'Hirn etwas gefragt' from hirn_chat_history
        ) done
       where at > now() - interval '91 days'
       group by 1, 2, 3`),
  ]);
  return toUsageFacts(people.rows, acts.rows);
}
