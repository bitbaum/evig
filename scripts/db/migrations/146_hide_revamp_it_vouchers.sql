-- Take Revamp-IT's gift vouchers out of evig's shop.
--
-- Decided by the owner on 2026-12-23: evig spun off from Revamp-IT and does not
-- sell its vouchers. They become drafts; nothing is deleted.

UPDATE listings
SET status = 'draft', updated_at = NOW()
WHERE status = 'active'
  AND is_revampit = true
  AND id IN (
    '2f3ae682-3f3d-4d5f-a636-c1d119a497b0', -- 50 francs
    '19a41f77-c274-4ee5-a59e-953d47264a06', -- 250 francs
    '23f90a67-7435-4fb8-8b8b-4e48cfb68c55' -- 500 francs
  );
