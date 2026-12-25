import { ARGENTINA } from "@/engines/rasters/argentina";
import { mask } from "@/engines/rasters/mask";
import { WORLD } from "@/engines/rasters/world";
import { burns, densify, RIVERS, terrain, type LonLat } from "@/engines/geo/geography";
import { hash2, RAD } from "@/engines/shared/math";
import { SLAB, UPLOAD } from "@/engines/software/shapes";

const uri = (body: string, w = 400, h = 400) =>
  `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2.4}" height="${h * 2.4}">${body}</svg>`).toString("base64")}`;

/** The hero globe as a still SVG. */
export function stippledGlobe(highlight = false) {
  const land = mask(WORLD), home = mask(ARGENTINA), l0 = -62 * RAD, S = Math.sin(-0.32), C = Math.cos(-0.32), R = 192;
  let grey = "", green = "";
  for (let la = -86; la < 86; la += 2.1)
    for (let lo = -180; lo < 180; lo += 2.1 / Math.max(0.2, Math.cos(la * RAD))) {
      if (!land(lo, la)) continue;
      const sin = Math.sin(la * RAD), cos = Math.cos(la * RAD), cl = Math.cos(lo * RAD - l0), d = S * sin + C * cos * cl;
      if (d < 0.05) continue;
      const x = 200 + R * cos * Math.sin(lo * RAD - l0), y = 200 - R * (C * sin - S * cos * cl), r = 1 + 0.9 * d;
      const dot = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"/>`;
      if (!highlight || home(lo, la)) green += dot;
      else grey += dot;
    }
  return uri(
    `<defs><radialGradient id="b" cx=".33" cy=".3" r=".75"><stop offset="0" stop-color="#F8FAF6"/><stop offset="1" stop-color="#C5D1C3"/></radialGradient></defs>` +
      `<circle cx="200" cy="200" r="${R}" fill="url(#b)"/><g fill="#8FA39A">${grey}</g><g fill="#2E6B3F">${green}</g>`,
  );
}

export const MAP = { width: 640, height: 630 };

/**
 * A still piece of the site's stippled map, as wide as `MAP`. `west` and `north` are its top left corner,
 * `scale` the pixels per degree of latitude and `step` the degrees between dots.
 */
function stippledMap(view: { west: number; north: number; scale: number; step: number }, over: (at: (p: LonLat) => LonLat, dots: LonLat[]) => string) {
  const { west, north, scale, step } = view, { width, height } = MAP;
  const kx = scale * Math.cos((north - height / scale / 2) * RAD);
  const at = ([lon, lat]: LonLat): LonLat => [(lon - west) * kx, (north - lat) * scale];
  const home = mask(ARGENTINA), relief: string[] = ["", "", "", "", ""], dots: LonLat[] = [];
  for (let j = 0; j * step * scale < height; j++)
    for (let i = 0; i * step * kx < width; i++) {
      const lon = west + (i + (hash2(i, j) - 0.5) * 0.65) * step, lat = north - (j + (hash2(j, i + 999) - 0.5) * 0.65) * step;
      if (!home(lon, lat)) continue;
      const h = terrain(lon, lat);
      if (hash2(i + 77, j + 33) > 0.45 + h * 0.6) continue;
      dots.push([lon, lat]);
      relief[Math.min(4, Math.floor(h * 5))] += dot(at([lon, lat]));
    }
  const grey = ["#B4C2BA", "#9DAFA6", "#82968C", "#5F7469", "#3B4F43"];
  return uri(relief.map((d, i) => stroke(d, grey[i], 2.5 + i * 0.35)).join("") + over(at, dots), width, height);
}

const dot = ([x, y]: LonLat) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
const stroke = (d: string, color: string, width: number, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round"/>`;

/** North and centre of Argentina with the fire pattern. No rivers here, as in the fire chapter. */
export const fireMap = () =>
  stippledMap({ west: -77, north: -21.2, scale: 29, step: 0.22 }, (at, dots) => {
    const d = dots.filter((p) => burns(...p)).map((p) => dot(at(p))).join("");
    return stroke(d, "#C44018", 11, 0.2) + stroke(d, "#C44018", 4.4);
  });

/** The Limay, Neuquén and Negro rivers. */
export const basinMap = () =>
  stippledMap({ west: -72.85, north: -36.3, scale: 126, step: 0.07 }, (at) =>
    [RIVERS.limay, RIVERS.neuquen, RIVERS.negro]
      .map((r) => stroke(densify(r as LonLat[], 0.045, 0.05).map((p) => dot(at(p))).join(""), "#1F6F8B", 5))
      .join(""),
  );

/** The five layers as a still SVG. */
export function slabStack() {
  const top = ["#FAFBFF", "#E4EBFF", "#CAD6FF", "#A0B3FF", "#5170FF"], edge = ["#A9B8F2", "#99ABF2", "#8298F0", "#6A83EE", "#3D57E0"];
  const at = (a: number, h: number, b: number) => {
    const k = Math.SQRT1_2, s = 362;
    return [200 + (a * k + b * k) * s, 197 + ((-a * k + b * k) * 0.58 - h * 0.81) * s];
  };
  let out = "";
  for (let l = 0; l < 5; l++) {
    const pts = SLAB.map(([x, z]) => at(x, (l - 2) * 0.15, z));
    const path = (o: number) => pts.map(([x, y]) => `${x.toFixed(1)},${(y + o).toFixed(1)}`).join(" ");
    for (let o = 9; o > 0; o -= 1) out += `<polygon points="${path(o)}" fill="${edge[l]}"/>`;
    out += `<polygon points="${path(0)}" fill="${top[l]}"/>`;
  }
  for (const [a, b, x, y] of UPLOAD) {
    const n = Math.round(Math.hypot(x - a, y - b) / 0.024);
    for (let i = 0; i <= n; i++) {
      const u = a + ((x - a) * i) / n, w = b + ((y - b) * i) / n;
      const [px, py] = at((u - w) * Math.SQRT1_2, 0.3, (u + w) * Math.SQRT1_2);
      out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.7" fill="#fff"/>`;
    }
  }
  return uri(out);
}
