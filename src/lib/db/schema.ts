import {
  pgTable,
  text,
  boolean,
  timestamp,
  uuid,
  smallint,
  doublePrecision,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ============================================================
// Better Auth tables
// ============================================================

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified")
    .$defaultFn(() => false)
    .notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
});

// ============================================================
// App tables
// ============================================================

export const profiles = pgTable("profiles", {
  id: text("id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  role: text("role", { enum: ["citizen", "parish", "municipality", "ngo", "admin"] })
    .notNull()
    .default("citizen"),
  name: text("name"),
  parish: text("parish"),
  municipality: text("municipality"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  referenceId: text("reference_id"),
  category: text("category").notNull(),
  severityLevel: smallint("severity_level").notNull().default(1),
  status: text("status", {
    enum: ["pendente", "em_analise", "resolvido", "encerrado"],
  })
    .notNull()
    .default("pendente"),
  description: text("description"),
  photos: text("photos")
    .array()
    .notNull()
    .default(sql`'{}'`),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  addressHint: text("address_hint"),
  isAnonymous: boolean("is_anonymous").notNull().default(true),
  userId: text("user_id").references(() => profiles.id, {
    onDelete: "set null",
  }),
  contactEmail: text("contact_email"),
  internalNotes: text("internal_notes"),
  parish: text("parish"),
  municipality: text("municipality"),
});

export const reportResponses = pgTable("report_responses", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  reportId: uuid("report_id")
    .notNull()
    .references(() => reports.id, { onDelete: "cascade" }),
  createdBy: text("created_by").references(() => profiles.id, { onDelete: "set null" }),
  text: text("text"),
  photos: text("photos")
    .array()
    .notNull()
    .default(sql`'{}'`),
});

export const supportLocations = pgTable("support_locations", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  name: text("name").notNull(),
  type: text("type", {
    enum: ["refeitorio", "abrigo", "associacao", "gabinete", "saude", "outro"],
  }).notNull(),
  active: boolean("active").notNull().default(true),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  address: text("address"),
  parish: text("parish"),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  servicesPt: text("services_pt")
    .array()
    .notNull()
    .default(sql`'{}'`),
  servicesEn: text("services_en")
    .array()
    .notNull()
    .default(sql`'{}'`),
  servicesFr: text("services_fr")
    .array()
    .notNull()
    .default(sql`'{}'`),
  schedule: text("schedule"),
  addedBy: text("added_by").references(() => profiles.id, {
    onDelete: "set null",
  }),
});

export const guideEntries = pgTable("guide_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  category: text("category", {
    enum: [
      "direitos_inquilino",
      "o_que_e_ilegal",
      "como_pedir_ajuda",
      "contactos_uteis",
    ],
  }).notNull(),
  orderIndex: smallint("order_index").notNull().default(0),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  titlePt: text("title_pt").notNull(),
  titleEn: text("title_en"),
  titleFr: text("title_fr"),
  titleAr: text("title_ar"),
  contentPt: text("content_pt").notNull(),
  contentEn: text("content_en"),
  contentFr: text("content_fr"),
});
