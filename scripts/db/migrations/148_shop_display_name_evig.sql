-- Migration 147 renamed the shop's account; the name shown on every listing
-- comes from its profile, which still said Revamp-IT.

UPDATE user_profiles
SET display_name = 'evig'
WHERE display_name = 'Revamp-IT'
  AND user_id IN (SELECT id FROM users WHERE email = 'shop@revamp-it.ch');
