-- evig's shop sells as evig, not as Revamp-IT.
--
-- Decided by the owner on 2026-12-23. The shop's system account and the pickup
-- place of its listings still carried Revamp-IT's name. The account keeps its
-- email: it is the key the code finds it by, and nobody logs in with it.

UPDATE users
SET name = 'evig'
WHERE email = 'shop@revamp-it.ch' AND name = 'Revamp-IT';

UPDATE listings
SET pickup_location = 'Zürich', updated_at = NOW()
WHERE is_revampit = true AND pickup_location IN ('Revamp-IT Zürich', 'evig Zürich');

-- A graphics card migration 145 missed: small PC parts are out of the shop.
UPDATE listings
SET status = 'draft', updated_at = NOW()
WHERE status = 'active'
  AND is_revampit = true
  AND id = '7b02a969-8391-4003-be5d-1f921524bdc8'; -- PEGATRON DTURKSBAA10HP
