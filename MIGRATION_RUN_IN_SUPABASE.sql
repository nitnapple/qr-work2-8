-- Run this in Supabase SQL Editor

-- 1. Add missing columns to qr_scans table
ALTER TABLE qr_scans
  ADD COLUMN IF NOT EXISTS os text,
  ADD COLUMN IF NOT EXISTS ip_address text;

-- 2. Create increment_scans function (atomic counter)
CREATE OR REPLACE FUNCTION increment_scans(qr_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE qr_codes
  SET scans = COALESCE(scans, 0) + 1,
      updated_at = now()
  WHERE id = qr_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Allow the scan route to insert without auth (service role bypasses RLS)
-- The service role key already bypasses RLS so no extra policy needed.

-- 4. Useful view: scan stats per QR code (optional but handy)
CREATE OR REPLACE VIEW qr_scan_stats AS
SELECT
  q.id,
  q.user_id,
  q.name,
  q.type,
  q.is_dynamic,
  q.scans,
  COUNT(s.id) AS logged_scans,
  MAX(s.scanned_at) AS last_scanned_at
FROM qr_codes q
LEFT JOIN qr_scans s ON s.qr_code_id = q.id
GROUP BY q.id, q.user_id, q.name, q.type, q.is_dynamic, q.scans;
