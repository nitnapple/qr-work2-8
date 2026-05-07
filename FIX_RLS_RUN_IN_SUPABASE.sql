-- Run this in Supabase SQL Editor if QR codes are not saving

-- Drop and recreate the policy to make sure it's correct
DROP POLICY IF EXISTS "Users can manage their own QR codes" ON qr_codes;

-- Allow logged-in users to insert their own QR codes
CREATE POLICY "Users can insert their own QR codes"
ON qr_codes FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Allow users to read their own QR codes
CREATE POLICY "Users can read their own QR codes"
ON qr_codes FOR SELECT
USING (auth.uid() = user_id);

-- Allow users to update their own QR codes
CREATE POLICY "Users can update their own QR codes"
ON qr_codes FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Allow users to delete their own QR codes
CREATE POLICY "Users can delete their own QR codes"
ON qr_codes FOR DELETE
USING (auth.uid() = user_id);

-- Also fix qr_scans — service role bypasses RLS but add policy anyway
DROP POLICY IF EXISTS "Users can view scans for their QR codes" ON qr_scans;

CREATE POLICY "Service role can insert scans"
ON qr_scans FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can view their own scans"
ON qr_scans FOR SELECT
USING (
  auth.uid() = (
    SELECT user_id FROM qr_codes WHERE id = qr_code_id
  )
);
