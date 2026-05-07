-- ============================================================
-- QR MAKER — Dynamic QR System Upgrade Migration
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1. Add new columns to qr_codes
ALTER TABLE qr_codes
  ADD COLUMN IF NOT EXISTS custom_slug     text UNIQUE,
  ADD COLUMN IF NOT EXISTS tags            text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS is_favorite     boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS expires_at      timestamp with time zone,
  ADD COLUMN IF NOT EXISTS scan_limit      integer,
  ADD COLUMN IF NOT EXISTS archived_at     timestamp with time zone,
  ADD COLUMN IF NOT EXISTS last_scanned_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS folder          text DEFAULT '',
  ADD COLUMN IF NOT EXISTS notes           text DEFAULT '',
  ADD COLUMN IF NOT EXISTS updated_at      timestamp with time zone DEFAULT now();

-- 2. Add new columns to qr_scans
ALTER TABLE qr_scans
  ADD COLUMN IF NOT EXISTS referrer        text,
  ADD COLUMN IF NOT EXISTS utm_source      text,
  ADD COLUMN IF NOT EXISTS utm_medium      text,
  ADD COLUMN IF NOT EXISTS utm_campaign    text,
  ADD COLUMN IF NOT EXISTS os             text,
  ADD COLUMN IF NOT EXISTS ip_address     text;

-- 3. Redirect history table
CREATE TABLE IF NOT EXISTS qr_redirect_history (
  id           uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  qr_code_id   uuid REFERENCES qr_codes(id) ON DELETE CASCADE NOT NULL,
  old_content  text NOT NULL,
  new_content  text NOT NULL,
  changed_at   timestamp with time zone DEFAULT now(),
  changed_by   uuid REFERENCES auth.users(id)
);

ALTER TABLE qr_redirect_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view redirect history for their QR codes"
ON qr_redirect_history FOR SELECT
USING (
  auth.uid() = (SELECT user_id FROM qr_codes WHERE id = qr_code_id)
);

CREATE POLICY "Users can insert redirect history for their QR codes"
ON qr_redirect_history FOR INSERT
WITH CHECK (
  auth.uid() = (SELECT user_id FROM qr_codes WHERE id = qr_code_id)
);

-- 4. Custom slug lookup index
CREATE INDEX IF NOT EXISTS idx_qr_codes_custom_slug ON qr_codes(custom_slug);
CREATE INDEX IF NOT EXISTS idx_qr_codes_user_id ON qr_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_qr_scans_qr_code_id ON qr_scans(qr_code_id);
CREATE INDEX IF NOT EXISTS idx_qr_scans_scanned_at ON qr_scans(scanned_at);

-- 5. Function: check if QR is expired or scan-limited
CREATE OR REPLACE FUNCTION is_qr_active(qr_id uuid)
RETURNS boolean AS $$
DECLARE
  qr qr_codes%ROWTYPE;
BEGIN
  SELECT * INTO qr FROM qr_codes WHERE id = qr_id;
  IF NOT FOUND THEN RETURN false; END IF;
  IF qr.status != 'active' THEN RETURN false; END IF;
  IF qr.expires_at IS NOT NULL AND qr.expires_at < now() THEN RETURN false; END IF;
  IF qr.scan_limit IS NOT NULL AND qr.scans >= qr.scan_limit THEN RETURN false; END IF;
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Update last_scanned_at on scan
CREATE OR REPLACE FUNCTION update_qr_on_scan(qr_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE qr_codes
  SET
    scans = COALESCE(scans, 0) + 1,
    last_scanned_at = now(),
    updated_at = now()
  WHERE id = qr_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
