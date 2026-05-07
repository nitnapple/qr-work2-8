-- Fix QR code edit permissions
-- Run this in Supabase SQL Editor

-- Drop all existing qr_codes policies and recreate cleanly
DROP POLICY IF EXISTS "Users can insert their own QR codes" ON qr_codes;
DROP POLICY IF EXISTS "Users can read their own QR codes" ON qr_codes;
DROP POLICY IF EXISTS "Users can update their own QR codes" ON qr_codes;
DROP POLICY IF EXISTS "Users can delete their own QR codes" ON qr_codes;
DROP POLICY IF EXISTS "Users can manage their own QR codes" ON qr_codes;

-- Recreate all policies cleanly
CREATE POLICY "qr_codes_select"
ON qr_codes FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "qr_codes_insert"
ON qr_codes FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "qr_codes_update"
ON qr_codes FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "qr_codes_delete"
ON qr_codes FOR DELETE
USING (auth.uid() = user_id);

-- Fix qr_redirect_history policies
DROP POLICY IF EXISTS "Users can view redirect history for their QR codes" ON qr_redirect_history;
DROP POLICY IF EXISTS "Users can insert redirect history for their QR codes" ON qr_redirect_history;

CREATE POLICY "redirect_history_select"
ON qr_redirect_history FOR SELECT
USING (
  auth.uid() = (SELECT user_id FROM qr_codes WHERE id = qr_code_id)
);

CREATE POLICY "redirect_history_insert"
ON qr_redirect_history FOR INSERT
WITH CHECK (
  auth.uid() = (SELECT user_id FROM qr_codes WHERE id = qr_code_id)
);

-- Ensure updated_at column exists
ALTER TABLE qr_codes
  ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone DEFAULT now();

-- Ensure all new columns from v2 migration exist
ALTER TABLE qr_codes
  ADD COLUMN IF NOT EXISTS custom_slug      text,
  ADD COLUMN IF NOT EXISTS tags             text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS is_favorite      boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS expires_at       timestamp with time zone,
  ADD COLUMN IF NOT EXISTS scan_limit       integer,
  ADD COLUMN IF NOT EXISTS last_scanned_at  timestamp with time zone,
  ADD COLUMN IF NOT EXISTS notes            text DEFAULT '';

-- Confirm RLS is enabled
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_redirect_history ENABLE ROW LEVEL SECURITY;
