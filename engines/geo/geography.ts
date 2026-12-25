import { fbm, hash2, vnoise } from "../shared/math";

export type LonLat = [number, number];

/** Simplified river courses, upstream to downstream. */
export const RIVERS = {
  limay: [[-71.1, -41.05], [-70.95, -40.75], [-70.6, -40.45], [-70.05, -40.1], [-69.6, -39.7], [-69.2, -39.45], [-68.8, -39.27], [-68.4, -39.05], [-68.06, -38.97]],
  neuquen: [[-70.75, -36.4], [-70.45, -36.9], [-70.27, -37.38], [-70.05, -37.75], [-69.6, -38.05], [-69.1, -38.25], [-68.75, -38.4], [-68.4, -38.65], [-68.06, -38.97]],
  negro: [[-68.06, -38.97], [-67.6, -39.05], [-67.0, -39.1], [-66.2, -39.3], [-65.6, -39.6], [-65.0, -40.0], [-64.3, -40.45], [-63.75, -40.85], [-63.0, -41.03]],
  parana: [[-54.6, -25.6], [-55.9, -27.35], [-57.5, -27.3], [-58.7, -27.45], [-59.3, -28.9], [-59.8, -30.3], [-60.6, -31.6], [-60.65, -32.95], [-59.6, -33.7], [-58.6, -34.1]],
  primero: [[-64.75, -31.3], [-64.45, -31.38], [-64.18, -31.42], [-63.8, -31.25], [-63.3, -31.0], [-62.95, -30.8]],
  segundo: [[-64.7, -31.75], [-64.3, -31.65], [-63.9, -31.6], [-63.4, -31.35], [-63.0, -30.95]],
  tercero: [[-64.8, -32.2], [-64.4, -32.17], [-64.1, -32.18], [-63.5, -32.4], [-62.9, -32.5], [-62.1, -32.6], [-61.0, -32.75], [-60.65, -32.95]],
  cuarto: [[-64.9, -32.9], [-64.35, -33.12], [-63.9, -33.2], [-63.3, -33.4], [-62.9, -33.3]],
  quinto: [[-65.6, -32.6], [-65.3, -33.3], [-64.6, -33.9], [-63.8, -34.2], [-63.2, -34.5]],
} satisfies Record<string, LonLat[]>;

export type River = keyof typeof RIVERS;
export const RIVER_NAMES = Object.keys(RIVERS) as River[];

/** Areas drawn with a finer grid of dots once the map is close: [west, south, east, north]. */
export const DETAIL_ZONES = [[-72.2, -41.6, -65.5, -36.2], [-66, -35, -61.2, -29.8], [-60.6, -35.6, -57, -33]];

/** Crest of the Andes as [lat, lon], north to south. */
const ANDES = [[-22, -66.5], [-25, -68.3], [-28.5, -69.4], [-31, -70.0], [-33, -69.9], [-35, -70.4], [-37, -71.0], [-39.6, -71.6], [-42, -71.8], [-44, -71.7], [-46, -71.8], [-48, -72.6], [-50, -73.2], [-52, -72], [-56, -70]];

function andesLon(lat: number) {
  for (let i = 0; i < ANDES.length - 1; i++) {
    const a = ANDES[i], b = ANDES[i + 1];
    if (lat <= a[0] && lat >= b[0]) return a[1] + ((b[1] - a[1]) * (lat - a[0])) / (b[0] - a[0]);
  }
  return -70;
}

/** Illustrative relief in [0, 1]: the Andes, the Sierras de Córdoba and some noise. */
export function terrain(lon: number, lat: number) {
  const d = lon - andesLon(lat);
  const sierras = Math.exp(-(((lon + 64.6) / 0.55) ** 2 + ((lat + 31.7) / 1.5) ** 2));
  const h = Math.exp(-Math.max(0, d) / 2.3) * 0.8 + sierras * 0.55 + fbm(lon * 1.3 + 40, lat * 1.3 + 40) * 0.45 - 0.12;
  return Math.max(0, Math.min(1, h));
}

/** Illustrative fire pattern: whether the dot at this point burns. */
export function burns(lon: number, lat: number) {
  if (lat <= -42) return false;
  const dry = fbm(lon * 1.7 + 9, lat * 1.7 + 9, 3) + (lat > -34 ? 0.08 : 0);
  return dry > 0.6 && hash2(lon * 3e3, lat * 3e3) > 0.35;
}

/** Resamples a polyline every `step` degrees with a slight natural wiggle. */
export function densify(line: LonLat[], step: number, wiggle: number): LonLat[] {
  const out: LonLat[] = [];
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = Math.max(1, Math.round(L / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, x = a[0] + dx * t, y = a[1] + dy * t;
      const w = (vnoise(x * 9 + 5, y * 9 + 5) - 0.5) * wiggle;
      out.push([x - (dy / L) * w, y + (dx / L) * w]);
    }
  }
  out.push(line[line.length - 1]);
  return out;
}
