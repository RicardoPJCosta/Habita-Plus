"use server";

import { db } from "@/lib/db";
import { reports } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { z } from "zod";
import { CATEGORY_IDS } from "@/lib/categories";
import { PARISHES } from "@/lib/parishes";

async function geocodeAddress(
  addressHint: string,
  parish: string,
  municipality: string
): Promise<{ lat: number; lng: number } | null> {
  try {
    const parishData = PARISHES.find(
      (p) => p.name === parish && p.municipality === municipality
    );

    const query = [addressHint, parish, municipality, "Portugal"]
      .filter(Boolean)
      .join(", ");

    const params = new URLSearchParams({
      q: query,
      format: "json",
      limit: "1",
      countrycodes: "pt",
    });

    if (parishData) {
      const [west, south, east, north] = parishData.bbox;
      params.set("viewbox", `${west},${south},${east},${north}`);
      params.set("bounded", "1");
    }

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?${params}`,
      { headers: { "User-Agent": "HabitaPlus/1.0 (habita-plus)" } }
    );

    if (!res.ok) return null;
    const data = await res.json();

    // If bounded search returned nothing, retry without bounds
    if ((!data || data.length === 0) && parishData) {
      const params2 = new URLSearchParams({
        q: query,
        format: "json",
        limit: "1",
        countrycodes: "pt",
      });
      const res2 = await fetch(
        `https://nominatim.openstreetmap.org/search?${params2}`,
        { headers: { "User-Agent": "HabitaPlus/1.0 (habita-plus)" } }
      );
      if (!res2.ok) return null;
      const data2 = await res2.json();
      if (!data2 || data2.length === 0) return null;
      return { lat: parseFloat(data2[0].lat), lng: parseFloat(data2[0].lon) };
    }

    if (!data || data.length === 0) return null;
    return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
  } catch {
    return null;
  }
}

const reportSchema = z.object({
  category: z.enum(CATEGORY_IDS),
  severity_level: z.coerce.number().int().min(1).max(3),
  description: z.string().max(2000).optional(),
  lat: z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), z.number().optional()),
  lng: z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), z.number().optional()),
  address_hint: z.string().max(500).optional(),
  parish: z.string().max(200).optional(),
  municipality: z.string().max(200).optional(),
  is_anonymous: z.enum(["true", "false"]).transform((v) => v === "true"),
  contact_email: z.string().email().optional().or(z.literal("")),
});

const isDbConfigured =
  !!process.env.DATABASE_URL &&
  process.env.DATABASE_URL !== "your-neon-database-url";

export async function submitReport(_prev: unknown, formData: FormData) {
  const parsed = reportSchema.safeParse({
    category: formData.get("category"),
    severity_level: formData.get("severity"),
    description: formData.get("description"),
    lat: formData.get("lat"),
    lng: formData.get("lng"),
    address_hint: formData.get("address_hint"),
    parish: formData.get("parish"),
    municipality: formData.get("municipality"),
    is_anonymous: formData.get("anonymous"),
    contact_email: formData.get("contact_email"),
  });

  if (!parsed.success) {
    return { error: "Dados inválidos. Verifica os campos obrigatórios." };
  }

  const { category, severity_level, description, parish, municipality, is_anonymous, contact_email } =
    parsed.data;

  let { lat, lng, address_hint } = parsed.data;

  // Require either GPS coordinates or a text address with parish
  const hasCoords = lat != null && lng != null;
  const hasAddress = !!(address_hint?.trim() && parish?.trim());
  if (!hasCoords && !hasAddress) {
    return { error: "Indica a localização ou escreve a morada com a freguesia." };
  }

  // Geocode the address when no GPS coordinates are available
  if (!hasCoords && address_hint && parish && municipality) {
    const geocoded = await geocodeAddress(address_hint, parish, municipality);
    if (geocoded) {
      lat = geocoded.lat;
      lng = geocoded.lng;
    }
  }

  const photosRaw = formData.get("photos");
  const photos: string[] = photosRaw ? JSON.parse(photosRaw as string) : [];

  if (!isDbConfigured) {
    // Demo mode — simulate success
    const refId = Math.random().toString(36).substring(2, 10).toUpperCase();
    return { success: true, refId };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  const userId = is_anonymous ? null : (session?.user?.id ?? null);

  const refId = `HAB-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  const [inserted] = await db
    .insert(reports)
    .values({
      category,
      severityLevel: severity_level,
      description: description || null,
      lat,
      lng,
      addressHint: address_hint || null,
      parish: parish || null,
      municipality: municipality || null,
      isAnonymous: is_anonymous,
      userId,
      contactEmail: contact_email || null,
      photos,
      referenceId: refId,
    })
    .returning({ id: reports.id, referenceId: reports.referenceId });

  if (!inserted) {
    return { error: "Erro ao submeter a denúncia. Tenta novamente." };
  }

  return { success: true, refId: inserted.referenceId ?? inserted.id.substring(0, 8).toUpperCase() };
}
