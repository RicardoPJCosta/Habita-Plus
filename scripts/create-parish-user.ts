/**
 * Cria um utilizador de testes com role "parish" para testar
 * a gestão de denúncias ao nível de freguesia.
 * Uso: npm run seed:parish
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/lib/db/schema";
import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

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
  emailAndPassword: { enabled: true },
  baseURL: "http://localhost:3000",
});

const TEST_EMAIL    = "freguesia.falagueira@habita.test";
const TEST_NAME     = "Falagueira-Venda Nova (Teste)";
const TEST_PASSWORD = "Freguesia@2026!";
const TEST_PARISH   = "Falagueira-Venda Nova";
const TEST_MUNICIPALITY = "Amadora";

async function main() {
  console.log("A criar utilizador de freguesia de teste...\n");

  let userId: string;

  const existing = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(eq(schema.user.email, TEST_EMAIL))
    .limit(1);

  if (existing.length > 0) {
    userId = existing[0].id;
    console.log("Utilizador já existe — a atualizar role para parish...");
  } else {
    const result = await scriptAuth.api.signUpEmail({
      body: { email: TEST_EMAIL, password: TEST_PASSWORD, name: TEST_NAME },
      headers: new Headers(),
    });
    userId = result.user.id;
    console.log("Utilizador criado:", TEST_EMAIL);
  }

  await db
    .insert(schema.profiles)
    .values({
      id: userId,
      name: TEST_NAME,
      role: "parish",
    })
    .onConflictDoUpdate({
      target: schema.profiles.id,
      set: { role: "parish", name: TEST_NAME },
    });

  console.log("\n✓ Utilizador de freguesia configurado com sucesso!");
  console.log(`  Email:       ${TEST_EMAIL}`);
  console.log(`  Password:    ${TEST_PASSWORD}`);
  console.log(`  Role:        parish`);
  console.log(`  Freguesia:   ${TEST_PARISH}`);
  console.log(`  Município:   ${TEST_MUNICIPALITY}`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Erro:", err.message ?? err);
  process.exit(1);
});
