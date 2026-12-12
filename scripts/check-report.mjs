import { config } from 'dotenv';
config({ path: '.env.local' });
import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL);
const rows = await sql`SELECT reference_id, lat, lng, address_hint, parish, municipality, status FROM reports WHERE reference_id = 'HAB-2026-RMI1QT'`;
console.log(JSON.stringify(rows, null, 2));
