"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
});

export async function login(_prev: unknown, formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Email ou palavra-passe inválidos." };
  }

  try {
    await auth.api.signInEmail({
      body: { email: parsed.data.email, password: parsed.data.password },
      headers: await headers(),
    });
  } catch {
    return { error: "Credenciais incorretas. Tenta novamente." };
  }

  redirect("/dashboard");
}

export async function register(_prev: unknown, formData: FormData) {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    name: formData.get("name"),
  });

  if (!parsed.success) {
    return { error: "Dados inválidos. Verifica os campos." };
  }

  let userId: string | null = null;
  let userName: string | null = null;

  try {
    const result = await auth.api.signUpEmail({
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
        name: parsed.data.name,
      },
      headers: await headers(),
    });
    userId = result.user.id;
    userName = result.user.name;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "";
    if (message.toLowerCase().includes("already")) {
      return { error: "Este email já está registado." };
    }
    return { error: "Erro ao criar conta. Tenta novamente." };
  }

  // Create profile record for the new user
  if (userId) {
    await db
      .insert(profiles)
      .values({ id: userId, name: userName, role: "citizen" })
      .onConflictDoNothing();
  }

  redirect("/dashboard");
}

export async function logout() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
