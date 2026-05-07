-- Add style_config column to store full QR customization
ALTER TABLE qr_codes
  ADD COLUMN IF NOT EXISTS style_config jsonb DEFAULT '{}';

-- Add dynamic_count tracking for free tier limit
-- (We'll count via query, no extra column needed)

-- Ensure all needed columns exist
ALTER TABLE qr_codes
  ADD COLUMN IF NOT EXISTS updated_at      timestamp with time zone DEFAULT now(),
  ADD COLUMN IF NOT EXISTS custom_slug     text,
  ADD COLUMN IF NOT EXISTS tags            text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS is_favorite     boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS expires_at      timestamp with time zone,
  ADD COLUMN IF NOT EXISTS scan_limit      integer,
  ADD COLUMN IF NOT EXISTS last_scanned_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS notes           text DEFAULT '';

-- Clean recreate of update policy (fixes edit not working)
DROP POLICY IF EXISTS "qr_codes_update" ON qr_codes;
DROP POLICY IF EXISTS "Users can update their own QR codes" ON qr_codes;

CREATE POLICY "qr_codes_update"
ON qr_codes FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
