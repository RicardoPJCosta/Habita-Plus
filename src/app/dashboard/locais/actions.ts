"use server";

import { db } from "@/lib/db";
import { supportLocations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const LocationSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  type: z.enum(["refeitorio", "abrigo", "associacao", "gabinete", "saude", "outro"]),
  address: z.string().optional(),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
  schedule: z.string().optional(),
  parish: z.string().optional(),
  services_pt: z.string().optional(),
});

type ActionState = { error?: string; success?: boolean } | null;

export async function createLocation(_: ActionState, formData: FormData): Promise<ActionState> {
  const raw = Object.fromEntries(formData.entries());
  const parsed = LocationSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { services_pt: servicesCsv, ...rest } = parsed.data;
  const services = servicesCsv ? servicesCsv.split(",").map((s) => s.trim()).filter(Boolean) : [];

  try {
    await db.insert(supportLocations).values({
      name: rest.name,
      type: rest.type,
      address: rest.address || null,
      lat: rest.lat,
      lng: rest.lng,
      phone: rest.phone || null,
      email: rest.email || null,
      website: rest.website || null,
      schedule: rest.schedule || null,
      parish: rest.parish || null,
      servicesPt: services,
      servicesEn: [],
      servicesFr: [],
      active: true,
    });
  } catch {
    return { error: "Erro ao guardar. Verifica a configuração da base de dados." };
  }

  revalidatePath("/dashboard/locais");
  revalidatePath("/mapa");
  return { success: true };
}

export async function toggleLocation(id: string, active: boolean): Promise<ActionState> {
  try {
    await db
      .update(supportLocations)
      .set({ active })
      .where(eq(supportLocations.id, id));
  } catch {
    return { error: "Erro ao atualizar." };
  }
  revalidatePath("/dashboard/locais");
  revalidatePath("/mapa");
  return { success: true };
}

export async function deleteLocation(id: string): Promise<ActionState> {
  try {
    await db.delete(supportLocations).where(eq(supportLocations.id, id));
  } catch {
    return { error: "Erro ao eliminar." };
  }
  revalidatePath("/dashboard/locais");
  revalidatePath("/mapa");
  return { success: true };
}
