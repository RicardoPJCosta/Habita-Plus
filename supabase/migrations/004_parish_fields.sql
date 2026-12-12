-- Migration 004: Add parish and municipality to reports
ALTER TABLE reports ADD COLUMN IF NOT EXISTS parish text;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS municipality text;
