/**
 * The SQL half of `lib/public-name`: the name a user chose, by user id.
 *
 * For a query that names somebody other than its reader (an asker, a reviewer,
 * the other party of an order or a conversation). It reads
 * `user_profiles.display_name` and nothing else, so the account name never
 * enters the row. Null when the person chose no name: the reader then shows a
 * neutral label.
 */
import { sql, type AnyColumn, type SQL } from 'drizzle-orm';
import { userProfiles } from '@/db/schema';

export function chosenPublicNameOf(userId: AnyColumn | SQL): SQL<string | null> {
  return sql<
    string | null
  >`(SELECT NULLIF(TRIM(pn.display_name), '') FROM ${userProfiles} pn WHERE pn.user_id = ${userId})`;
}
