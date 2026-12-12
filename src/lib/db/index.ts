import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Fall back to a dummy URL so the module loads at build time without DATABASE_URL.
// Actual queries are always guarded by isDbConfigured checks in pages/actions.
const sql = neon(process.env.DATABASE_URL ?? "postgresql://user:pass@localhost/db");
export const db = drizzle(sql, { schema });
