import { config } from 'dotenv';
config({ path: '.env.local' });
import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL);
await sql`CREATE TABLE IF NOT EXISTS report_responses (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  timestamptz NOT NULL DEFAULT now(),
  report_id   uuid NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  created_by  text REFERENCES profiles(id) ON DELETE SET NULL,
  text        text,
  photos      text[] NOT NULL DEFAULT '{}'
)`;
await sql`CREATE INDEX IF NOT EXISTS report_responses_report_id_idx ON report_responses(report_id)`;
console.log('Migration 006 applied.');
