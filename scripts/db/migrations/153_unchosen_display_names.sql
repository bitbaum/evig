-- Migration 153: a display name nobody chose is not a public name
--
-- user_profiles.display_name is "the name a person chose to be seen under".
-- For sellers of the first months that is not true. The ensure_seller_profile()
-- trigger of migration 031 wrote the ACCOUNT name (users.name, which sign-in
-- providers fill with the full legal name) into seller_profiles.display_name on
-- a person's first listing, migration 121 carried that copy over to
-- user_profiles.display_name, and only 133 stopped the trigger from doing it.
-- Those people never typed a public name; the marketplace showed their legal
-- name to everybody, signed out, as if they had.
--
-- So: on a seller, a display name that is letter for letter the account name is
-- cleared. Their listings then say "Privatverkäufer:in" until they type the
-- name buyers should see (seller profile, or the field on the sell form, both
-- of which start empty). Somebody who really did type their own account name
-- types it once more.
--
-- Nothing is lost: the cleared value equals users.name, which is not touched.
-- To undo for one person:
--   UPDATE user_profiles up SET display_name = u.name
--   FROM users u WHERE u.id = up.user_id AND u.id = '<id>';
--
-- The shop's own account (migration 148) keeps its name: it is the
-- organisation's, and it was set on purpose.

UPDATE user_profiles up
SET display_name = NULL,
    updated_at = NOW()
FROM users u
WHERE u.id = up.user_id
  AND up.display_name IS NOT NULL
  AND lower(btrim(up.display_name)) = lower(btrim(u.name))
  AND u.email <> 'shop@revamp-it.ch'
  AND EXISTS (SELECT 1 FROM seller_profiles sp WHERE sp.user_id = up.user_id);
