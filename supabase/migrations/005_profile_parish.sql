-- Add parish and municipality fields to profiles so parish-role users
-- can be scoped to a specific parish/municipality.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS parish text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS municipality text;
