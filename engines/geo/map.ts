import { ARGENTINA } from "../rasters/argentina";
import { mask } from "../rasters/mask";
import { clear, fit, surface } from "../shared/canvas";
import { clamp, fbm, hash2, mixRgb, rgba, smooth, TAU } from "../shared/math";
import { Ticker, type Motion } from "../shared/ticker";
import { densify, DETAIL_ZONES, RIVER_NAMES, RIVERS, terrain, type LonLat, type River } from "./geography";
import { COLOR, isNarrow } from "./theme";

export const isArgentina = mask(ARGENTINA);

export interface MapView {
  lon: number;
  lat: number;
  z: number;
  /** Rivers to keep at full strength. All of them when omitted. */
  focus?: readonly River[];
  /** Shows the fire pattern. */
  fires?: boolean;
  /** False removes rivers, lake and flow. */
  rivers?: boolean;
}

/** The stippled map of Argentina: relief dots, rivers with moving water, and fire dots. */
export class ArgentinaMap {
  private readonly s;
  private readonly ticker: Ticker;
  private readonly cur = { lon: -64.5, lat: -38.6, z: 1 };
  private tgt = { ...this.cur };
  private focus: readonly River[] | undefined;
  private fires = 0;
  private firesTo = 0;
  private rivers = 1;
  private riversTo = 1;
  private pointer: { x: number; y: number } | null = null;
  /** Off while the hero globe covers the map. */
  visible = false;

  private n = 0;
  private lon = new Float32Array(0);
  private lat = new Float32Array(0);
  private x = new Float32Array(0);
  private y = new Float32Array(0);
  private vx = new Float32Array(0);
  private vy = new Float32Array(0);
  private readonly base: number[][] = [[], [], [], [], []];
  private readonly detail: number[][] = [[], [], [], [], []];
  private readonly hot: number[] = [];
  private readonly courses = {} as Record<River, LonLat[]>;
  private readonly lake: LonLat[] = [];
  private timer = 0;
  private readonly water: { r: River; u: number; v: number }[] = [];

  constructor(
    private readonly cv: HTMLCanvasElement,
    private readonly motion: Motion,
  ) {
    this.s = surface(cv);
    this.ticker = new Ticker(this.frame, () => motion.live);
    fit(cv, this.s);
    // The hero covers the map at first, so it is prepared in short slices that never hold up the page.
    const work = this.prepare();
    const slice = () => {
      const start = performance.now();
      while (performance.now() - start < 6)
        if (work.next().done) {
          this.settle();
          this.kick();
          return;
        }
      this.timer = window.setTimeout(slice);
    };
    this.timer = window.setTimeout(slice);
  }

  private *prepare() {
    const dots: [number, number, number, boolean][] = [];
    const add = (lon: number, lat: number, fine: boolean) => {
      if (!isArgentina(lon, lat)) return;
      const h = terrain(lon, lat);
      if (hash2(lon * 1e3, lat * 1e3) <= 0.45 + h * 0.6) dots.push([lon, lat, h, fine]);
    };
    for (let lat = -55.4; lat <= -21.6; lat += 0.15) {
      yield;
      for (let lon = -74; lon <= -53; lon += 0.15)
        add(lon + (hash2(lon * 977, lat * 331) - 0.5) * 0.1, lat + (hash2(lat * 719, lon * 113) - 0.5) * 0.1, false);
    }
    for (const [w, so, e, no] of DETAIL_ZONES)
      for (let lat = so; lat <= no; lat += 0.045) {
        yield;
        for (let lon = w; lon <= e; lon += 0.045) {
          const edge = Math.min(lon - w, e - lon, lat - so, no - lat);
          if (hash2(lon * 773, lat * 911) > smooth(0, 1.5, edge)) continue;
          add(lon + (hash2(lon * 571, lat * 233) - 0.5) * 0.03, lat + (hash2(lat * 419, lon * 97) - 0.5) * 0.03, true);
        }
      }

    const n = dots.length;
    this.lon = new Float32Array(n);
    this.lat = new Float32Array(n);
    this.x = new Float32Array(n);
    this.y = new Float32Array(n);
    this.vx = new Float32Array(n);
    this.vy = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      if (i % 500 === 0) yield;
      const [lon, lat, h, fine] = dots[i];
      this.lon[i] = lon;
      this.lat[i] = lat;
      (fine ? this.detail : this.base)[Math.min(4, Math.floor(h * 5))].push(i);
      if (fine || lat <= -42) continue;
      const dry = fbm(lon * 1.7 + 9, lat * 1.7 + 9, 3) + (lat > -34 ? 0.08 : 0);
      if (dry > 0.6 && hash2(lon * 3e3, lat * 3e3) > 0.35) this.hot.push(i);
    }

    for (const r of RIVER_NAMES) {
      yield;
      this.courses[r] = densify(RIVERS[r] as LonLat[], 0.025, 0.05);
      const count = Math.max(6, Math.round(this.courses[r].length / 14));
      for (let k = 0; k < count; k++)
        this.water.push({ r, u: hash2(k * 31, r.length * 7), v: 0.0012 + hash2(k * 13, r.length) * 0.0016 });
    }
    // Mar Chiquita
    for (let k = 0; k < 420; k++) {
      const a = hash2(k, 7) * TAU, rr = Math.sqrt(hash2(k, 9));
      this.lake.push([-62.6 + Math.cos(a) * rr * 0.55, -30.75 + Math.sin(a) * rr * 0.3]);
    }
    this.n = n;
  }

  resize() {
    if (!fit(this.cv, this.s)) return;
    this.settle();
    this.kick();
  }

  setView(v: MapView) {
    this.tgt = { lon: v.lon, lat: v.lat, z: v.z };
    this.focus = v.focus;
    this.firesTo = v.fires ? 1 : 0;
    this.riversTo = v.rivers === false ? 0 : 1;
    if (this.motion.still) this.settle();
    else this.kick();
  }

  point(x: number, y: number) {
    this.pointer = { x, y };
    if (this.visible) this.kick();
  }

  kick() {
    this.ticker.kick();
  }

  stop() {
    this.ticker.stop();
  }

  destroy() {
    this.stop();
    clearTimeout(this.timer);
  }

  /** Jumps to the end of any move in progress. */
  settle() {
    Object.assign(this.cur, this.tgt);
    this.fires = this.firesTo;
    this.rivers = this.riversTo;
    for (let i = 0; i < this.n; i++) {
      const p = this.project(this.lon[i], this.lat[i]);
      this.x[i] = p[0];
      this.y[i] = p[1];
      this.vx[i] = this.vy[i] = 0;
    }
    this.draw();
  }

  unproject(x: number, y: number) {
    const s = this.scale();
    return { lon: this.cur.lon + (x - this.ox()) / (s * 0.82), lat: this.cur.lat - (y - this.oy()) / s };
  }

  private ox() {
    return this.s.w * (isNarrow(this.s.w) ? 0.5 : 0.62);
  }
  private oy() {
    return this.s.h * (isNarrow(this.s.w) ? 0.27 : 0.5);
  }
  private scale() {
    return Math.min(this.s.w / (22 * 0.82), this.s.h / 35) * this.cur.z * (isNarrow(this.s.w) ? 0.66 : 1);
  }
  private project(lon: number, lat: number): [number, number] {
    const s = this.scale();
    return [this.ox() + (lon - this.cur.lon) * s * 0.82, this.oy() - (lat - this.cur.lat) * s];
  }

  private frame = () => {
    const moving = this.step();
    this.draw();
    return moving;
  };

  private step() {
    const c = this.cur, t = this.tgt;
    let moving = false;
    for (const k of ["lon", "lat"] as const) {
      const d = t[k] - c[k];
      if (Math.abs(d) > 1e-4) {
        c[k] += d * 0.055;
        moving = true;
      } else c[k] = t[k];
    }
    const dz = Math.log(t.z / c.z);
    if (Math.abs(dz) > 1e-3) {
      c.z *= Math.exp(dz * 0.055);
      moving = true;
    } else c.z = t.z;
    const df = this.firesTo - this.fires;
    if (Math.abs(df) > 0.01) {
      this.fires += df * 0.06;
      moving = true;
    } else this.fires = this.firesTo;
    const dr = this.riversTo - this.rivers;
    if (Math.abs(dr) > 0.01) {
      this.rivers += dr * 0.08;
      moving = true;
    } else this.rivers = this.riversTo;

    if (this.visible && this.rivers > 0.01) {
      const v = 2 / Math.max(1, Math.sqrt(c.z));
      for (const w of this.water) w.u = (w.u + w.v * v) % 1;
      moving = true;
    }

    // Every dot springs towards its place and leans away from the pointer.
    const m = this.pointer, R = 120, s = this.scale(), ox = this.ox(), oy = this.oy();
    const { x, y, vx, vy, lon, lat } = this;
    for (let i = 0; i < this.n; i++) {
      let ax = (ox + (lon[i] - c.lon) * s * 0.82 - x[i]) * 0.09;
      let ay = (oy - (lat[i] - c.lat) * s - y[i]) * 0.09;
      if (m) {
        const dx = x[i] - m.x, dy = y[i] - m.y, dd = dx * dx + dy * dy;
        if (dd < R * R && dd > 0.25) {
          const d = Math.sqrt(dd), f = (1 - d / R) * 2.2;
          ax += (dx / d) * f;
          ay += (dy / d) * f;
        }
      }
      vx[i] = (vx[i] + ax) * 0.78;
      vy[i] = (vy[i] + ay) * 0.78;
      x[i] += vx[i];
      y[i] += vy[i];
      if (!moving && (Math.abs(vx[i]) > 0.03 || Math.abs(vy[i]) > 0.03)) moving = true;
    }
    return moving;
  }

  private along(r: River, u: number) {
    const P = this.courses[r], f = u * (P.length - 1), i = Math.floor(f), j = Math.min(P.length - 1, i + 1), k = f - i;
    return this.project(P[i][0] + (P[j][0] - P[i][0]) * k, P[i][1] + (P[j][1] - P[i][1]) * k);
  }

  private draw() {
    const { g, w: W, h: H } = this.s;
    if (!W || !this.n) return;
    clear(this.s);
    const wide = !isNarrow(W), z = this.cur.z, X = this.x, Y = this.y;
    const zf = Math.min(2.2, 0.8 + Math.log2(1 + z) * 0.35) * (wide ? 1 : 0.72);
    const near = clamp((z - 2.5) / 2, 0, 1);

    const relief = (levels: number[][], alpha: number) =>
      levels.forEach((dots, b) => {
        const s = (1.35 + b * 0.3) * zf, hs = s / 2;
        g.fillStyle = rgba(mixRgb(COLOR.sand, COLOR.snow, b / 4), (0.5 + b * 0.1) * alpha);
        for (const i of dots) {
          const x = X[i], y = Y[i];
          if (x > -4 && y > -4 && x < W + 4 && y < H + 4) g.fillRect(x - hs, y - hs, s, s);
        }
      });
    relief(this.base, 1 - near * 0.55);
    if (near > 0.01) relief(this.detail, near);

    if (this.fires > 0.01) {
      const s = Math.min(3, 1.2 * zf) * (wide ? 1 : 0.8);
      for (const [r, a] of [[s * 3, 0.22], [s, 1]]) {
        g.fillStyle = rgba(COLOR.ember, this.fires * a);
        for (const i of this.hot) {
          const x = X[i], y = Y[i];
          if (x < -8 || y < -8 || x > W + 8 || y > H + 8) continue;
          g.beginPath();
          g.arc(x, y, r, 0, TAU);
          g.fill();
        }
      }
    }

    const wet = this.rivers;
    if (wet <= 0.01) return;
    const rs = Math.min(3.2, 1.5 * zf), rh = rs / 2;
    const strength = (r: River) => !this.focus || this.focus.includes(r);
    for (const r of RIVER_NAMES) {
      g.fillStyle = rgba(COLOR.water, (strength(r) ? 0.95 : 0.3) * wet);
      for (const p of this.courses[r]) {
        const q = this.project(p[0], p[1]);
        if (q[0] > -4 && q[1] > -4 && q[0] < W + 4 && q[1] < H + 4) g.fillRect(q[0] - rh, q[1] - rh, rs, rs);
      }
    }
    g.fillStyle = rgba(COLOR.water, 0.7 * wet);
    for (const p of this.lake) {
      const q = this.project(p[0], p[1]);
      g.fillRect(q[0] - rh * 0.8, q[1] - rh * 0.8, rs * 0.8, rs * 0.8);
    }
    if (this.motion.reduced) return;
    for (const w of this.water) {
      const a = (strength(w.r) ? 1 : 0.3) * wet;
      for (let k = 0; k < 5; k++) {
        const u = w.u - k * 0.004;
        if (u < 0) break;
        const q = this.along(w.r, u);
        g.fillStyle = rgba(COLOR.glint, a * (1 - k * 0.18));
        g.beginPath();
        g.arc(q[0], q[1], rs * 0.9 - k * 0.12, 0, TAU);
        g.fill();
      }
    }
  }
}
