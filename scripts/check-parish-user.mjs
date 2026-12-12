import { config } from 'dotenv';
config({ path: '.env.local' });
import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL);
await sql`UPDATE reports SET parish = 'Falagueira-Venda Nova', municipality = 'Amadora' WHERE reference_id = 'HAB-2026-Q7ZNHF'`;
console.log('Report updated.');
const rows = await sql`SELECT id, reference_id, status, parish, municipality FROM reports WHERE reference_id = 'HAB-2026-Q7ZNHF'`;
console.log(JSON.stringify(rows, null, 2));
