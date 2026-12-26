-- Two listings were tests, not things for sale. Their seller asked for them to
-- be taken offline (2026-12-26). The same change as "remove" in the admin
-- portal: hidden, not deleted, and set back with status = 'active'.

UPDATE listings
SET status = 'removed', updated_at = NOW()
WHERE id IN (
    'efdb6688-b304-4582-926e-16e7ccb5f496',
    'f023a9d0-51df-4baa-a71c-4003825ddebe'
  )
  AND status = 'active'
  AND is_revampit = false;
