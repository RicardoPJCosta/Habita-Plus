import {
  Home,
  AlertTriangle,
  Wrench,
  UserX,
  Droplets,
  Trash2,
  Hammer,
  Car,
  Paintbrush,
  Leaf,
  Shield,
  Heart,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";

export interface CategoryDef {
  id: string;
  group: "housing" | "public" | "safety";
  labelKey: string;
  descKey: string;
  icon: LucideIcon;
  color: string;
}

export const CATEGORY_GROUPS: { id: CategoryDef["group"]; labelKey: string }[] = [
  { id: "housing", labelKey: "group_housing" },
  { id: "public", labelKey: "group_public" },
  { id: "safety", labelKey: "group_safety" },
];

export const CATEGORY_DEFS: CategoryDef[] = [
  // Habitação
  { id: "alojamento_ilegal",    group: "housing", labelKey: "category_illegal",        descKey: "category_illegal_desc",        icon: Home,        color: "red"    },
  { id: "condicoes_precarias",  group: "housing", labelKey: "category_precarious",     descKey: "category_precarious_desc",     icon: AlertTriangle, color: "orange" },
  { id: "risco_estrutural",     group: "housing", labelKey: "category_structural",     descKey: "category_structural_desc",     icon: Wrench,      color: "yellow" },
  { id: "despejo_abusivo",      group: "housing", labelKey: "category_eviction",       descKey: "category_eviction_desc",       icon: UserX,       color: "red"    },
  { id: "sem_servicos_basicos", group: "housing", labelKey: "category_no_services",    descKey: "category_no_services_desc",    icon: Droplets,    color: "blue"   },
  // Espaço Público
  { id: "lixo",                 group: "public",  labelKey: "category_waste",          descKey: "category_waste_desc",          icon: Trash2,      color: "green"  },
  { id: "infraestrutura_publica", group: "public", labelKey: "category_infrastructure", descKey: "category_infrastructure_desc", icon: Hammer,      color: "orange" },
  { id: "estacionamento",       group: "public",  labelKey: "category_parking",        descKey: "category_parking_desc",        icon: Car,         color: "blue"   },
  { id: "vandalismo",           group: "public",  labelKey: "category_vandalism",      descKey: "category_vandalism_desc",      icon: Paintbrush,  color: "purple" },
  { id: "espacos_verdes",       group: "public",  labelKey: "category_green_spaces",   descKey: "category_green_spaces_desc",   icon: Leaf,        color: "green"  },
  // Segurança & Social
  { id: "seguranca",            group: "safety",  labelKey: "category_safety",         descKey: "category_safety_desc",         icon: Shield,      color: "blue"   },
  { id: "situacao_social",      group: "safety",  labelKey: "category_social",         descKey: "category_social_desc",         icon: Heart,       color: "pink"   },
  { id: "outro",                group: "safety",  labelKey: "category_other",          descKey: "category_other_desc",          icon: HelpCircle,  color: "gray"   },
];

/** Tuple para Zod z.enum() — derive sempre daqui para nunca desincronizar */
export const CATEGORY_IDS = CATEGORY_DEFS.map((c) => c.id) as [string, ...string[]];
