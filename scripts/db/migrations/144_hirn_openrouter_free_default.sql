-- Reset Hirn OpenRouter chat models that bill on our key.
--
-- Production applies this automatically: push to main runs
-- `.github/workflows/deploy-selfhost.yml`, which calls
-- `scripts/selfhost-deploy-evig.sh`. That script applies every
-- `scripts/db/migrations/*.sql` not yet recorded in `schema_migrations`
-- BEFORE activating the new release. A failed migration aborts the deploy.
--
-- Runtime guard (same release): `getChatResponse` still refuses a stored
-- paid model for non-payers even if this row is later changed in /admin/hirn.
--
-- Own-key rows (scope = user AND settings.api_key set) are left alone:
-- that spend is the reader's, not ours.
--
-- Default id: nvidia/nemotron-3-ultra-550b-a55b:free
-- (OpenRouter catalogue 2026-12-23: listed, pricing.prompt = 0,
-- pricing.completion = 0). Keep the `:free` suffix.

UPDATE hirn_provider_settings
SET
  settings = jsonb_set(
    jsonb_set(
      COALESCE(settings, '{}'::jsonb),
      '{model}',
      '"nvidia/nemotron-3-ultra-550b-a55b:free"'::jsonb
    ),
    '{description}',
    '"Free OpenRouter routing (:free). Non-payers never leave this tier on our key."'::jsonb
  ),
  updated_at = NOW()
WHERE provider = 'openrouter'
  AND NOT (
    scope = 'user'
    AND COALESCE(settings->>'api_key', '') <> ''
  )
  AND (
    settings->>'model' IS NULL
    OR (
      settings->>'model' <> 'openrouter/free'
      AND settings->>'model' NOT LIKE '%:free'
    )
  );
