export interface Parish {
  id: string;
  name: string;
  municipality: "Lisboa" | "Sintra" | "Amadora";
  lat: number;
  lng: number;
  zoom: number;
  /** [west, south, east, north] */
  bbox: [number, number, number, number];
}

export const PARISHES: Parish[] = [
  // ── LISBOA (24 freguesias) ────────────────────────────────────────────────
  { id: "lisboa-ajuda",              name: "Ajuda",                        municipality: "Lisboa", lat: 38.7050, lng: -9.2000, zoom: 15, bbox: [-9.220, 38.692, -9.182, 38.718] },
  { id: "lisboa-alcantara",          name: "Alcântara",                    municipality: "Lisboa", lat: 38.7040, lng: -9.1820, zoom: 15, bbox: [-9.200, 38.694, -9.166, 38.714] },
  { id: "lisboa-alvalade",           name: "Alvalade",                     municipality: "Lisboa", lat: 38.7480, lng: -9.1450, zoom: 14, bbox: [-9.162, 38.736, -9.128, 38.760] },
  { id: "lisboa-areeiro",            name: "Areeiro",                      municipality: "Lisboa", lat: 38.7330, lng: -9.1330, zoom: 15, bbox: [-9.143, 38.726, -9.123, 38.740] },
  { id: "lisboa-arroios",            name: "Arroios",                      municipality: "Lisboa", lat: 38.7270, lng: -9.1340, zoom: 14, bbox: [-9.148, 38.718, -9.120, 38.736] },
  { id: "lisboa-avenidas-novas",     name: "Avenidas Novas",               municipality: "Lisboa", lat: 38.7360, lng: -9.1490, zoom: 15, bbox: [-9.160, 38.728, -9.138, 38.744] },
  { id: "lisboa-beato",              name: "Beato",                        municipality: "Lisboa", lat: 38.7220, lng: -9.1170, zoom: 14, bbox: [-9.134, 38.712, -9.100, 38.732] },
  { id: "lisboa-belem",              name: "Belém",                        municipality: "Lisboa", lat: 38.6977, lng: -9.2110, zoom: 14, bbox: [-9.230, 38.688, -9.192, 38.707] },
  { id: "lisboa-benfica",            name: "Benfica",                      municipality: "Lisboa", lat: 38.7500, lng: -9.1980, zoom: 14, bbox: [-9.218, 38.738, -9.178, 38.762] },
  { id: "lisboa-campo-de-ourique",   name: "Campo de Ourique",             municipality: "Lisboa", lat: 38.7150, lng: -9.1600, zoom: 15, bbox: [-9.172, 38.708, -9.148, 38.722] },
  { id: "lisboa-campolide",          name: "Campolide",                    municipality: "Lisboa", lat: 38.7220, lng: -9.1680, zoom: 15, bbox: [-9.180, 38.714, -9.156, 38.730] },
  { id: "lisboa-carnide",            name: "Carnide",                      municipality: "Lisboa", lat: 38.7680, lng: -9.1920, zoom: 14, bbox: [-9.212, 38.756, -9.172, 38.780] },
  { id: "lisboa-estrela",            name: "Estrela",                      municipality: "Lisboa", lat: 38.7130, lng: -9.1670, zoom: 15, bbox: [-9.180, 38.706, -9.154, 38.720] },
  { id: "lisboa-lumiar",             name: "Lumiar",                       municipality: "Lisboa", lat: 38.7690, lng: -9.1600, zoom: 14, bbox: [-9.178, 38.758, -9.142, 38.780] },
  { id: "lisboa-marvila",            name: "Marvila",                      municipality: "Lisboa", lat: 38.7350, lng: -9.1010, zoom: 14, bbox: [-9.120, 38.724, -9.082, 38.746] },
  { id: "lisboa-misericordia",       name: "Misericórdia",                 municipality: "Lisboa", lat: 38.7100, lng: -9.1490, zoom: 15, bbox: [-9.158, 38.704, -9.140, 38.716] },
  { id: "lisboa-olivais",            name: "Olivais",                      municipality: "Lisboa", lat: 38.7670, lng: -9.1090, zoom: 14, bbox: [-9.130, 38.754, -9.088, 38.780] },
  { id: "lisboa-parque-nacoes",      name: "Parque das Nações",            municipality: "Lisboa", lat: 38.7630, lng: -9.0930, zoom: 14, bbox: [-9.110, 38.752, -9.076, 38.774] },
  { id: "lisboa-penha-de-franca",    name: "Penha de França",              municipality: "Lisboa", lat: 38.7280, lng: -9.1230, zoom: 15, bbox: [-9.134, 38.720, -9.112, 38.736] },
  { id: "lisboa-santa-clara",        name: "Santa Clara",                  municipality: "Lisboa", lat: 38.7770, lng: -9.1450, zoom: 14, bbox: [-9.164, 38.766, -9.126, 38.788] },
  { id: "lisboa-santa-maria-maior",  name: "Santa Maria Maior",            municipality: "Lisboa", lat: 38.7100, lng: -9.1380, zoom: 15, bbox: [-9.148, 38.703, -9.128, 38.717] },
  { id: "lisboa-santo-antonio",      name: "Santo António",                municipality: "Lisboa", lat: 38.7190, lng: -9.1480, zoom: 15, bbox: [-9.158, 38.712, -9.138, 38.726] },
  { id: "lisboa-sao-domingos",       name: "São Domingos de Benfica",      municipality: "Lisboa", lat: 38.7500, lng: -9.1720, zoom: 14, bbox: [-9.190, 38.738, -9.154, 38.762] },
  { id: "lisboa-sao-vicente",        name: "São Vicente",                  municipality: "Lisboa", lat: 38.7200, lng: -9.1270, zoom: 15, bbox: [-9.138, 38.712, -9.116, 38.728] },

  // ── SINTRA (11 freguesias) ────────────────────────────────────────────────
  { id: "sintra-agualva-mira",       name: "Agualva e Mira-Sintra",        municipality: "Sintra", lat: 38.7745, lng: -9.2760, zoom: 14, bbox: [-9.304, 38.756, -9.248, 38.795] },
  { id: "sintra-algueirao",          name: "Algueirão-Mem Martins",        municipality: "Sintra", lat: 38.8020, lng: -9.3390, zoom: 13, bbox: [-9.372, 38.784, -9.306, 38.820] },
  { id: "sintra-almargem",           name: "Almargem do Bispo, Pêro Pinheiro e Montelavar", municipality: "Sintra", lat: 38.8810, lng: -9.3640, zoom: 12, bbox: [-9.420, 38.848, -9.282, 38.930] },
  { id: "sintra-cacem-sao-marcos",   name: "Cacém e São Marcos",           municipality: "Sintra", lat: 38.7760, lng: -9.3040, zoom: 14, bbox: [-9.330, 38.762, -9.278, 38.798] },
  { id: "sintra-casal-cambra",       name: "Casal de Cambra",              municipality: "Sintra", lat: 38.7780, lng: -9.2580, zoom: 14, bbox: [-9.276, 38.768, -9.240, 38.788] },
  { id: "sintra-colares",            name: "Colares",                      municipality: "Sintra", lat: 38.7960, lng: -9.4480, zoom: 13, bbox: [-9.494, 38.768, -9.402, 38.824] },
  { id: "sintra-massama-monte",      name: "Massamá e Monte Abraão",       municipality: "Sintra", lat: 38.7570, lng: -9.2680, zoom: 14, bbox: [-9.292, 38.744, -9.244, 38.772] },
  { id: "sintra-queluz-belas",       name: "Queluz e Belas",               municipality: "Sintra", lat: 38.7560, lng: -9.2560, zoom: 13, bbox: [-9.290, 38.730, -9.204, 38.798] },
  { id: "sintra-rio-de-mouro",       name: "Rio de Mouro",                 municipality: "Sintra", lat: 38.7850, lng: -9.3200, zoom: 13, bbox: [-9.344, 38.768, -9.296, 38.802] },
  { id: "sintra-sao-joao-lampas",    name: "São João das Lampas e Terrugem", municipality: "Sintra", lat: 38.8760, lng: -9.3980, zoom: 12, bbox: [-9.452, 38.840, -9.344, 38.912] },
  { id: "sintra-sintra",             name: "Sintra",                       municipality: "Sintra", lat: 38.7978, lng: -9.3867, zoom: 13, bbox: [-9.430, 38.774, -9.343, 38.822] },

  // ── AMADORA (6 freguesias) ────────────────────────────────────────────────
  { id: "amadora-aguas-livres",      name: "Águas Livres",                  municipality: "Amadora", lat: 38.7500, lng: -9.2180, zoom: 14, bbox: [-9.238, 38.738, -9.196, 38.764] },
  { id: "amadora-alfragide",         name: "Alfragide",                    municipality: "Amadora", lat: 38.7310, lng: -9.2200, zoom: 14, bbox: [-9.244, 38.718, -9.196, 38.744] },
  { id: "amadora-encosta-sol",       name: "Encosta do Sol",               municipality: "Amadora", lat: 38.7580, lng: -9.2300, zoom: 14, bbox: [-9.252, 38.746, -9.208, 38.770] },
  { id: "amadora-falagueira",        name: "Falagueira-Venda Nova",        municipality: "Amadora", lat: 38.7630, lng: -9.2130, zoom: 14, bbox: [-9.228, 38.752, -9.198, 38.774] },
  { id: "amadora-mina-agua",         name: "Mina de Água",                 municipality: "Amadora", lat: 38.7420, lng: -9.2080, zoom: 14, bbox: [-9.222, 38.732, -9.194, 38.752] },
  { id: "amadora-venteira",          name: "Venteira",                     municipality: "Amadora", lat: 38.7490, lng: -9.1970, zoom: 14, bbox: [-9.212, 38.740, -9.182, 38.758] },
];

export const MUNICIPALITIES = ["Lisboa", "Sintra", "Amadora"] as const;
export type Municipality = (typeof MUNICIPALITIES)[number];

export function getParishesForMunicipality(municipality: Municipality): Parish[] {
  return PARISHES.filter((p) => p.municipality === municipality);
}

export function getParishById(id: string): Parish | undefined {
  return PARISHES.find((p) => p.id === id);
}
