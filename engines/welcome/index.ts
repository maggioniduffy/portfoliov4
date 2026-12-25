import { mask } from "../rasters/mask";
import { WORLD } from "../rasters/world";
import { clear, fit, surface } from "../shared/canvas";
import { lerp, RAD, rgba, TAU, vnoise, type RGB } from "../shared/math";
import { Motion, Ticker } from "../shared/ticker";
import type { Engine, EngineOptions } from "../shared/types";
import { HALF, SLAB, UPLOAD } from "../software/shapes";

export type WelcomeScene = "even" | "geo" | "software";

export interface WelcomeOptions extends EngineOptions {
  /** Receives the split as the CSS variable --split. */
  root: HTMLElement;
}

interface Trail {
  x: number;
  y: number;
  dir: number;
  turn: number;
  age: number;
  life: number;
  path: [number, number][];
}

const GREEN: RGB = [46, 107, 63], BLUE: RGB = [81, 112, 255];
const SLABS = ["#FAFBFF", "#E4EBFF", "#CAD6FF", "#A0B3FF", "#5170FF"];
const EDGES = ["#A9B8F2", "#99ABF2", "#8298F0", "#6A83EE", "#3D57E0"];
const SPLIT: Record<WelcomeScene, number> = { even: 0.5, geo: 0.58, software: 0.42 };

export function mount(canvas: HTMLCanvasElement, { root, paused = false, reducedMotion = false }: WelcomeOptions): Engine<WelcomeScene> {
  const motion = new Motion(paused, reducedMotion);
  const ac = new AbortController(), { signal } = ac;
  const s = surface(canvas), g = s.g;
  let stacked = false, split = 0.5, splitTo = 0.5, t = 0, gap = 0.15;
  let trails: Trail[] = [];

  const isLand = mask(WORLD);
  const land: [number, number, number][] = [];
  for (let la = -86; la < 86; la += 2.3)
    for (let lo = -180; lo < 180; lo += 2.3 / Math.max(0.2, Math.cos(la * RAD)))
      if (isLand(lo, la)) land.push([lo * RAD, Math.sin(la * RAD), Math.cos(la * RAD)]);

  const arrow = UPLOAD.flatMap(([a, b, x, y]) => {
    const n = Math.round(Math.hypot(x - a, y - b) / 0.024);
    return Array.from({ length: n + 1 }, (_, i): [number, number] => {
      const u = lerp(a, x, i / n), w = lerp(b, y, i / n);
      return [(u - w) * Math.SQRT1_2, (u + w) * Math.SQRT1_2];
    });
  });

  const dot = (x: number, y: number, r: number) => {
    g.moveTo(x + r, y);
    g.arc(x, y, r, 0, TAU);
  };

  function globe(x: number, y: number, R: number) {
    const disc = (r: number, fill: CanvasGradient) => {
      g.fillStyle = fill;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    };
    const halo = g.createRadialGradient(x, y, R * 0.9, x, y, R * 1.3);
    halo.addColorStop(0, "rgba(143,163,154,.4)");
    halo.addColorStop(1, "rgba(143,163,154,0)");
    disc(R * 1.3, halo);
    const body = g.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R);
    body.addColorStop(0, "#F8FAF6");
    body.addColorStop(1, "#C5D1C3");
    disc(R, body);
    const l0 = -1.08 + t * 0.0013, S = Math.sin(-0.34), C = Math.cos(-0.34), r = Math.max(1, R * 0.0085);
    const groups: [number, number, number][][] = [[], [], []];
    for (const [lon, sin, cos] of land) {
      const cl = Math.cos(lon - l0), d = S * sin + C * cos * cl;
      if (d < 0.03) continue;
      groups[Math.min(2, (d * 3) | 0)].push([x + R * cos * Math.sin(lon - l0), y - R * (C * sin - S * cos * cl), r * (0.55 + 0.5 * d)]);
    }
    groups.forEach((dots, i) => {
      g.fillStyle = rgba(GREEN, 0.45 + i * 0.25);
      g.beginPath();
      for (const p of dots) dot(...p);
      g.fill();
    });
  }

  function stack(x: number, y: number, S: number) {
    const yaw = 0.785 + Math.sin(t * 0.007) * 0.09, C = Math.cos(yaw), N = Math.sin(yaw);
    const at = (a: number, h: number, b: number): [number, number] => [x + (a * C + b * N) * S, y + ((-a * N + b * C) * 0.58 - h * 0.81) * S];
    for (let l = 0; l < 5; l++) {
      const h = (l - 2) * gap, q = SLAB.map((p) => at(p[0], h, p[1]));
      const slab = (drop: number) => {
        g.beginPath();
        q.forEach((p, i) => (i ? g.lineTo(p[0], p[1] + drop) : g.moveTo(p[0], p[1] + drop)));
        g.closePath();
      };
      g.fillStyle = EDGES[l];
      for (let o = S * 0.024; o > 0; o -= 1.5) {
        slab(o);
        g.fill();
      }
      slab(0);
      g.fillStyle = SLABS[l];
      g.fill();
      if (l === 4 || motion.reduced) continue;
      for (let k = 0; k < 3; k++) {
        const u = (t * 0.008 + k / 3 + l * 0.13) % 1, e = HALF - 0.08;
        g.fillStyle = rgba(BLUE, Math.max(0, Math.sin(u * Math.PI)));
        g.beginPath();
        dot(...at([e, -e, e][k], h + u * gap, [e, e, -e][k]), S * 0.007);
        g.fill();
      }
    }
    g.fillStyle = "#fff";
    g.beginPath();
    for (const a of arrow) dot(...at(a[0], 2 * gap, a[1]), S * 0.007);
    g.fill();
  }

  /** New trails start on the green side, so the current always crosses to the blue one. */
  function spawn(p: Trail, anywhere = false) {
    const x = Math.random() * s.w, y = Math.random() * s.h;
    p.x = !stacked && !anywhere ? x * split : x;
    p.y = stacked && !anywhere ? y * split : y;
    p.path = [];
    p.age = p.turn = 0;
    p.dir = stacked ? Math.PI / 2 : 0;
    p.life = 300 + Math.random() * 420;
    return p;
  }
  const isBlue = (p: Trail) => (stacked ? p.y > s.h * split : p.x > s.w * split);

  function flow() {
    for (const p of trails) {
      const a = (vnoise(p.x * 0.0024, p.y * 0.0024 + t * 0.0008) - 0.5) * 3 + (stacked ? 1.35 : 0);
      if (!isBlue(p)) p.dir = a;
      else if (p.turn-- <= 0) {
        p.dir = (Math.round(a / (Math.PI / 4)) * Math.PI) / 4;
        p.turn = 22 + Math.random() * 30;
      }
      p.x += Math.cos(p.dir) * 1.25;
      p.y += Math.sin(p.dir) * 1.25;
      if (++p.age % 3 === 0) {
        p.path.push([p.x, p.y]);
        if (p.path.length > 30) p.path.shift();
      }
      if (p.age > p.life || p.x > s.w + 30 || p.y > s.h + 30 || p.y < -30 || p.x < -30) spawn(p);
    }
  }

  function drawFlow() {
    g.lineWidth = 1.3;
    for (const p of trails) {
      const k = Math.min(1, p.age / 40, (p.life - p.age) / 40), n = p.path.length;
      if (k <= 0 || n < 2) continue;
      const blue = isBlue(p), color = blue ? BLUE : GREEN;
      for (let i = 1; i < n; i++) {
        g.strokeStyle = rgba(color, (k * 0.42 * i) / n);
        g.beginPath();
        g.moveTo(...p.path[i - 1]);
        g.lineTo(...p.path[i]);
        g.stroke();
      }
      if (!blue) continue;
      g.fillStyle = rgba(color, k * 0.8);
      g.beginPath();
      dot(p.x, p.y, 2);
      g.fill();
    }
  }

  function draw() {
    const { w: W, h: H } = s;
    clear(s);
    drawFlow();
    const a = (stacked ? H : W) * split, b = (stacked ? H : W) - a;
    g.save();
    g.beginPath();
    if (stacked) {
      const R = Math.min(a * 0.33, W * 0.27);
      g.rect(0, 0, W, a);
      g.clip();
      globe(W - R * 0.7, a * 0.46, R);
      g.restore();
      stack(W - Math.min(b * 0.62, W * 0.5) * 0.4, a + b * 0.42, Math.min(b * 0.72, W * 0.6));
    } else if (H <= 520) {
      // Short windows: to the right of the text and under the controls.
      const R = Math.min(H * 0.24, W * 0.15), z = Math.min(H * 0.48, W * 0.3);
      g.rect(0, 0, a, H);
      g.clip();
      globe(a - R * 0.9, H * 0.5, R);
      g.restore();
      stack(W - z * 0.42, H * 0.46, z);
    } else {
      const R = Math.min(H * 0.255, W * 0.165);
      g.rect(0, 0, a, H);
      g.clip();
      globe(Math.max(a * 0.62, R + 40), H * 0.41, R);
      g.restore();
      stack(a + b * 0.55, H * 0.365, Math.min(H * 0.58, W * 0.37));
    }
  }

  const applySplit = () => root.style.setProperty("--split", `${(split * 100).toFixed(2)}%`);
  const settle = () => {
    split = splitTo;
    gap = splitTo < 0.45 ? 0.19 : 0.15;
    applySplit();
    draw();
  };
  const ticker = new Ticker(
    () => {
      t++;
      split = lerp(split, splitTo, 0.09);
      gap = lerp(gap, splitTo < 0.45 ? 0.19 : 0.15, 0.08);
      applySplit();
      flow();
      draw();
      return true;
    },
    () => motion.live,
  );

  function resize() {
    if (!fit(canvas, s)) return;
    // Same condition as in welcome.css. Phones on their side keep the two columns.
    stacked = (s.w <= 800 && s.w / s.h <= 4 / 3) || s.w <= s.h;
    split = splitTo = 0.5;
    trails = Array.from({ length: stacked ? 26 : 64 }, () => spawn({} as Trail, true));
    for (let i = 0; i < 120; i++) {
      flow();
      t++;
    }
    settle();
  }
  document.addEventListener(
    "visibilitychange",
    () => {
      motion.hidden = document.hidden;
      if (motion.hidden) ticker.stop();
      else ticker.kick();
    },
    { signal },
  );
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  ticker.kick();

  return {
    setScene(scene) {
      canvas.dataset.scene = scene;
      if (stacked) return;
      splitTo = SPLIT[scene];
      if (motion.still) settle();
    },
    pause() {
      motion.paused = true;
      ticker.stop();
      settle();
    },
    resume() {
      motion.paused = false;
      ticker.kick();
    },
    destroy() {
      ticker.stop();
      ro.disconnect();
      ac.abort();
    },
  };
}
