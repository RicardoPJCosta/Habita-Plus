"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { reports, profiles, reportResponses } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

const VALID_STATUSES = ["pendente", "em_analise", "resolvido", "encerrado"] as const;
type Status = (typeof VALID_STATUSES)[number];

export async function updateReportStatus(reportId: string, newStatus: string) {
  if (!VALID_STATUSES.includes(newStatus as Status)) {
    return { error: "Estado inválido." };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return { error: "Não autenticado." };
  }

  const profile = await db
    .select({ role: profiles.role, parish: profiles.parish, municipality: profiles.municipality })
    .from(profiles)
    .where(eq(profiles.id, session.user.id))
    .limit(1)
    .then((rows) => rows[0] ?? null);

  if (!profile) {
    return { error: "Perfil não encontrado." };
  }

  if (profile.role !== "admin" && profile.role !== "parish" && profile.role !== "municipality") {
    return { error: "Sem permissão para alterar o estado." };
  }

  // Parish users can only update reports belonging to their parish
  let whereClause;
  if (profile.role === "admin") {
    whereClause = eq(reports.id, reportId);
  } else if (profile.role === "parish") {
    if (!profile.parish || !profile.municipality) {
      return { error: "Conta de freguesia sem freguesia associada." };
    }
    whereClause = and(
      eq(reports.id, reportId),
      eq(reports.parish, profile.parish),
      eq(reports.municipality, profile.municipality)
    );
  } else {
    // municipality role — can update all reports in their municipality
    if (!profile.municipality) {
      return { error: "Conta de município sem município associado." };
    }
    whereClause = and(
      eq(reports.id, reportId),
      eq(reports.municipality, profile.municipality)
    );
  }

  const result = await db
    .update(reports)
    .set({ status: newStatus as Status, updatedAt: new Date() })
    .where(whereClause)
    .returning({ id: reports.id });

  if (result.length === 0) {
    return { error: "Denúncia não encontrada ou sem permissão." };
  }

  return { success: true };
}

export async function addReportResponse(
  reportId: string,
  text: string,
  photos: string[]
) {
  if (!text.trim() && photos.length === 0) {
    return { error: "Escreve uma resposta ou adiciona pelo menos uma foto." };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) return { error: "Não autenticado." };

  const profile = await db
    .select({ role: profiles.role, parish: profiles.parish, municipality: profiles.municipality })
    .from(profiles)
    .where(eq(profiles.id, session.user.id))
    .limit(1)
    .then((r) => r[0] ?? null);

  if (!profile) return { error: "Perfil não encontrado." };

  const allowedRoles = ["admin", "parish", "municipality"] as const;
  if (!allowedRoles.includes(profile.role as typeof allowedRoles[number])) {
    return { error: "Sem permissão para responder." };
  }

  // Verify the user can access this report (same permission logic as status change)
  let reportCheck;
  if (profile.role === "admin") {
    reportCheck = await db.select({ id: reports.id }).from(reports).where(eq(reports.id, reportId)).limit(1);
  } else if (profile.role === "parish") {
    if (!profile.parish || !profile.municipality) return { error: "Conta de freguesia sem freguesia associada." };
    reportCheck = await db.select({ id: reports.id }).from(reports).where(
      and(eq(reports.id, reportId), eq(reports.parish, profile.parish), eq(reports.municipality, profile.municipality))
    ).limit(1);
  } else {
    if (!profile.municipality) return { error: "Conta de município sem município associado." };
    reportCheck = await db.select({ id: reports.id }).from(reports).where(
      and(eq(reports.id, reportId), eq(reports.municipality, profile.municipality))
    ).limit(1);
  }

  if (!reportCheck || reportCheck.length === 0) {
    return { error: "Denúncia não encontrada ou sem permissão." };
  }

  await db.insert(reportResponses).values({
    reportId,
    createdBy: session.user.id,
    text: text.trim() || null,
    photos,
  });

  return { success: true };
}
