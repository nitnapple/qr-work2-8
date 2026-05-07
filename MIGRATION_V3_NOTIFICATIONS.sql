-- ============================================================
-- QR MAKER — Notifications + Location Fix Migration
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1. Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id           uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title        text NOT NULL,
  body         text,
  type         text DEFAULT 'info', -- 'scan_milestone','new_scan','qr_status','system'
  read         boolean DEFAULT false,
  qr_code_id   uuid REFERENCES qr_codes(id) ON DELETE SET NULL,
  created_at   timestamp with time zone DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own notifications"
ON notifications FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(user_id, read);

-- 2. Fix qr_scans location columns (ensure they all exist)
ALTER TABLE qr_scans
  ADD COLUMN IF NOT EXISTS country     text DEFAULT '',
  ADD COLUMN IF NOT EXISTS city        text DEFAULT '',
  ADD COLUMN IF NOT EXISTS state       text DEFAULT '',
  ADD COLUMN IF NOT EXISTS os          text DEFAULT '',
  ADD COLUMN IF NOT EXISTS ip_address  text DEFAULT '',
  ADD COLUMN IF NOT EXISTS referrer    text DEFAULT '',
  ADD COLUMN IF NOT EXISTS utm_source  text DEFAULT '',
  ADD COLUMN IF NOT EXISTS utm_medium  text DEFAULT '',
  ADD COLUMN IF NOT EXISTS utm_campaign text DEFAULT '';

-- 3. Auto-create scan milestone notifications via trigger
CREATE OR REPLACE FUNCTION notify_scan_milestone()
RETURNS trigger AS $$
DECLARE
  qr_record qr_codes%ROWTYPE;
  owner_id  uuid;
  milestone int;
BEGIN
  SELECT * INTO qr_record FROM qr_codes WHERE id = NEW.qr_code_id;
  IF NOT FOUND THEN RETURN NEW; END IF;
  owner_id := qr_record.user_id;

  -- Check milestones: 10, 50, 100, 500, 1000, 5000, 10000
  FOR milestone IN SELECT unnest(ARRAY[10,50,100,500,1000,5000,10000]) LOOP
    IF qr_record.scans = milestone THEN
      INSERT INTO notifications (user_id, title, body, type, qr_code_id)
      VALUES (
        owner_id,
        qr_record.name || ' hit ' || milestone || ' scans! 🎉',
        'Your QR code "' || qr_record.name || '" just reached ' || milestone || ' total scans.',
        'scan_milestone',
        qr_record.id
      );
    END IF;
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_scan_milestone ON qr_scans;
CREATE TRIGGER on_scan_milestone
  AFTER INSERT ON qr_scans
  FOR EACH ROW EXECUTE FUNCTION notify_scan_milestone();

-- 4. Function to create a notification when QR status changes
CREATE OR REPLACE FUNCTION notify_qr_status_change()
RETURNS trigger AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO notifications (user_id, title, body, type, qr_code_id)
    VALUES (
      NEW.user_id,
      '"' || NEW.name || '" is now ' || NEW.status,
      'Your QR code status was changed to ' || NEW.status || '.',
      'qr_status',
      NEW.id
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_qr_status_change ON qr_codes;
CREATE TRIGGER on_qr_status_change
  AFTER UPDATE ON qr_codes
  FOR EACH ROW EXECUTE FUNCTION notify_qr_status_change();

-- 5. Function to log QR destination changes in redirect history
CREATE OR REPLACE FUNCTION log_redirect_change()
RETURNS trigger AS $$
BEGIN
  IF OLD.content IS DISTINCT FROM NEW.content AND NEW.is_dynamic = true THEN
    INSERT INTO qr_redirect_history (qr_code_id, old_content, new_content, changed_by)
    VALUES (NEW.id, OLD.content, NEW.content, NEW.user_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_qr_content_change ON qr_codes;
CREATE TRIGGER on_qr_content_change
  AFTER UPDATE ON qr_codes
  FOR EACH ROW EXECUTE FUNCTION log_redirect_change();

-- 6. Seed a welcome notification for existing users (optional)
-- INSERT INTO notifications (user_id, title, body, type)
-- SELECT id, 'Welcome to QR Maker! 👋',
--        'Start by creating your first dynamic QR code.',
--        'system'
-- FROM auth.users
-- ON CONFLICT DO NOTHING;
