export type UserRole = "citizen" | "municipality" | "ngo" | "admin";
/** Aberto — novas categorias são adicionadas em src/lib/categories.ts sem migration */
export type ReportCategory = string;
export type ReportStatus = "pendente" | "em_analise" | "resolvido" | "encerrado";
export type LocationType =
  | "refeitorio"
  | "abrigo"
  | "associacao"
  | "gabinete"
  | "saude"
  | "outro";
export type GuideCategory =
  | "direitos_inquilino"
  | "o_que_e_ilegal"
  | "como_pedir_ajuda"
  | "contactos_uteis";

export interface Profile {
  id: string;
  role: UserRole;
  name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Report {
  id: string;
  created_at: string;
  updated_at: string;
  reference_id: string | null;
  category: ReportCategory;
  severity_level: 1 | 2 | 3;
  status: ReportStatus;
  description: string | null;
  photos: string[];
  lat: number;
  lng: number;
  address_hint: string | null;
  is_anonymous: boolean;
  user_id: string | null;
  contact_email: string | null;
  internal_notes: string | null;
}

export interface SupportLocation {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  type: LocationType;
  active: boolean;
  lat: number;
  lng: number;
  address: string | null;
  parish: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  services_pt: string[];
  services_en: string[];
  services_fr: string[];
  schedule: string | null;
  added_by: string | null;
}

export interface GuideEntry {
  id: string;
  slug: string;
  category: GuideCategory;
  order_index: number;
  published: boolean;
  created_at: string;
  updated_at: string;
  title_pt: string;
  title_en: string | null;
  title_fr: string | null;
  title_ar: string | null;
  content_pt: string;
  content_en: string | null;
  content_fr: string | null;
  content_ar: string | null;
}

// Insert types (omit generated fields)
export type InsertReport = Omit<Report, "id" | "created_at" | "updated_at" | "reference_id" | "status" | "internal_notes">;
export type InsertSupportLocation = Omit<SupportLocation, "id" | "created_at" | "updated_at">;

// Dashboard stats helper
export interface ReportStats {
  total: number;
  pending: number;
  in_progress: number;
  resolved: number;
  closed: number;
  by_category: Record<string, number>;
  by_severity: Record<number, number>;
}
