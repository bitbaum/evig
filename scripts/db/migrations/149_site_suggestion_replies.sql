-- The admin inbox answers requests by mail and keeps the answer with the request.

ALTER TABLE site_suggestions
  ADD COLUMN IF NOT EXISTS reply      TEXT,
  ADD COLUMN IF NOT EXISTS replied_at TIMESTAMPTZ;
