/**
 * Script de configuração do administrador.
 * Cria o utilizador ricardopjcosta@gmail.com com role "admin".
 * Uso: npm run seed:admin
 */
import { config } from "dotenv";
config({ path: ".env.local" });

// Must configure WebSocket BEFORE creating the neon client
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/lib/db/schema";
import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

// Create a fresh db instance (after neonConfig is set)
const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

const scriptAuth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
  },
  baseURL: "http://localhost:3000",
});

const ADMIN_EMAIL = "ricardopjcosta@gmail.com";
const ADMIN_NAME = "Ricardo Costa";
const TEMP_PASSWORD = "Admin@Habita2026!";

async function main() {
  console.log("A criar administrador...\n");

  let userId: string;

  // Verificar se o utilizador já existe
  const existing = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(eq(schema.user.email, ADMIN_EMAIL))
    .limit(1);

  if (existing.length > 0) {
    userId = existing[0].id;
    console.log("Utilizador já existe — a atualizar role para admin...");
  } else {
    // Criar via Better Auth
    const result = await scriptAuth.api.signUpEmail({
      body: {
        email: ADMIN_EMAIL,
        password: TEMP_PASSWORD,
        name: ADMIN_NAME,
      },
      headers: new Headers(),
    });
    userId = result.user.id;
    console.log("Utilizador criado:", ADMIN_EMAIL);
  }

  // Garantir que o perfil existe e tem role admin
  await db
    .insert(schema.profiles)
    .values({ id: userId, name: ADMIN_NAME, role: "admin" })
    .onConflictDoUpdate({
      target: schema.profiles.id,
      set: { role: "admin" },
    });

  console.log("\n✓ Administrador configurado com sucesso!");
  console.log(`  Email:    ${ADMIN_EMAIL}`);
  console.log(`  Password: ${TEMP_PASSWORD}`);
  console.log("\n  ⚠️  Altera a password após o primeiro login.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Erro:", err.message ?? err);
  process.exit(1);
});
