import type { MapView } from "@/engines/geo";

export type GeoChapterId = "intro" | "neuquen" | "rainfall" | "flowsim" | "basin" | "cordoba" | "fire" | "other";
export type GeoSectionId = GeoChapterId | "path" | "tools" | "contact";

/** Where the map flies for each section. */
export const GEO_VIEWS: Record<GeoSectionId | "top", MapView> = {
  top: { lon: -64.5, lat: -38.6, z: 1 },
  intro: { lon: -64.5, lat: -38.6, z: 1 },
  neuquen: { lon: -69.4, lat: -38.9, z: 5, focus: ["limay", "neuquen", "negro"] },
  rainfall: { lon: -69.6, lat: -37.8, z: 6, focus: ["neuquen"] },
  flowsim: { lon: -70.3, lat: -37.3, z: 8, focus: ["neuquen"] },
  basin: { lon: -68.2, lat: -39.0, z: 10 },
  cordoba: { lon: -63.5, lat: -32.2, z: 5, focus: ["primero", "segundo", "tercero", "cuarto", "quinto"] },
  fire: { lon: -64.5, lat: -38.4, z: 0.9, fires: true, rivers: false },
  other: { lon: -64, lat: -38, z: 0.55 },
  path: { lon: -64.5, lat: -35, z: 1.4 },
  tools: { lon: -64.5, lat: -38.6, z: 1 },
  contact: { lon: -68.5, lat: -38.4, z: 0.95 },
};
