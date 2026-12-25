import type { MapView } from "@/engines/geo";
import type en from "@/messages/en.json";

export interface Role {
  id: keyof typeof en.roles;
  kind: "work" | "study";
  from: string;
  /** null while it is ongoing. */
  to: string | null;
  geo: boolean;
  software: boolean;
  /** Bar size in the timeline: roughly the length in months, evened out so short roles stay clickable. */
  months: number;
  /** Where the map goes when the role is selected. */
  view: MapView;
}

const NEUQUEN: MapView = { lon: -68.3, lat: -38.9, z: 6, focus: ["limay", "neuquen", "negro"] };
const CORDOBA: MapView = { lon: -64, lat: -31.8, z: 5, focus: ["primero", "segundo", "tercero", "cuarto", "quinto"] };
const BUENOS_AIRES: MapView = { lon: -59, lat: -34.6, z: 5, focus: ["parana"] };
const COUNTRY: MapView = { lon: -64, lat: -38.4, z: 0.95 };

export const ROLES: readonly Role[] = [
  { id: "uncoma", kind: "study", from: "2019", to: "2022", geo: true, software: true, months: 36, view: NEUQUEN },
  { id: "patagonian", kind: "work", from: "2021-11", to: "2022-01", geo: true, software: true, months: 3, view: NEUQUEN },
  { id: "ensolvers", kind: "work", from: "2022-06", to: "2022-08", geo: true, software: true, months: 3, view: COUNTRY },
  { id: "itba", kind: "study", from: "2022", to: "2022", geo: true, software: true, months: 6, view: BUENOS_AIRES },
  { id: "teaching", kind: "work", from: "2022-08", to: "2023-02", geo: true, software: true, months: 7, view: NEUQUEN },
  { id: "scale", kind: "work", from: "2023-05", to: "2024-02", geo: true, software: true, months: 10, view: COUNTRY },
  { id: "unc", kind: "study", from: "2023", to: null, geo: true, software: true, months: 30, view: CORDOBA },
  { id: "freelance", kind: "work", from: "2025-05", to: null, geo: true, software: true, months: 20, view: CORDOBA },
  {
    id: "spaceapps",
    kind: "work",
    from: "2026",
    to: "2026",
    geo: true,
    software: false,
    months: 3,
    view: { lon: -64, lat: -34, z: 1.4, fires: true },
  },
];

export const DEFAULT_ROLE: Role["id"] = "freelance";
