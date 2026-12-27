import { clear, fit, surface } from "../shared/canvas";
import { clamp, lerp, mixRgb, rgba, TAU } from "../shared/math";
import { Motion, Ticker } from "../shared/ticker";
import type { EngineOptions, StirrableEngine } from "../shared/types";
import { Circuit } from "./circuit";
import { HALF, Shapes, SLAB, type ShapeName } from "./shapes";
import { BLUE, INK, SLABS } from "./theme";

export type SoftwareSceneId = "top" | "how" | "kkapp" | "thingteca" | "colchoncito" | "vivac" | "maps" | "career" | "stack" | "contact";

export interface SoftwareScene {
  id: SoftwareSceneId;
  /** Year shown in the career scene. */
  year?: string;
}

export interface SoftwareOptions extends EngineOptions {
  layers: { flow: HTMLCanvasElement };
  /** Names of the five layers, bottom to top. */
  layerNames: readonly string[];
  fonts: { sans: string; mono: string };
}

export interface SoftwareEngine extends StirrableEngine<SoftwareScene> {
  /** Lifts one layer of the stack, or none with -1. */
  highlight(layer: number): void;
}

interface Camera {
  cx: number;
  cy: number;
  s: number;
  yaw: number;
  pit: number;
  gap: number;
  /** 1 shows the solid slabs, 0 a flat field of dots. */
  slab: number;
  a: number;
}

const COUNT = 1500;
const CAMERA_KEYS = ["cx", "cy", "s", "yaw", "pit", "gap", "slab", "a"] as const;

export function mount(
  canvas: HTMLCanvasElement,
  { layers, layerNames, fonts, paused = false, reducedMotion = false }: SoftwareOptions,
): SoftwareEngine {
  const motion = new Motion(paused, reducedMotion);
  const ac = new AbortController(), { signal } = ac;
  const s = surface(canvas), g = s.g;
  const shapes = new Shapes(fonts.sans);
  const isNarrow = () => s.w <= 900;

  const cam: Camera = { cx: 0, cy: 0, s: 1, yaw: 0.78, pit: 0.6, gap: 0.16, slab: 1, a: 1 };
  const camTo: Camera = { ...cam };
  const cur = Array.from({ length: COUNT }, () => [0, 0, 0, 0, 0]);
  const tgt = Array.from({ length: COUNT }, () => [0, 0, 0, 0, 0]);
  const wait = new Int16Array(COUNT);
  const layer = Int8Array.from({ length: COUNT }, (_, i) => i % 5);
  let scene: SoftwareScene = { id: "top" };
  let shape: ShapeName = "", lifted = -1, labels = 0, labelsTo = 0, time = 0, yaw = 0;
  let mx = -1e4, my = -1e4, dead = false;

  const flow = new Circuit(layers.flow, (x, y) => !isNarrow() && Math.hypot(x - cam.cx, y - cam.cy) < cam.s * 0.5 * cam.a);

  function shot({ id, year = "2025" }: SoftwareScene): [ShapeName, Camera] {
    const W = s.w, H = s.h, mob = isNarrow();
    const S = mob ? Math.min(W * 0.86, H * 0.44) : Math.min(W * 0.45, H * 0.82);
    const flat: Camera = {
      cx: mob ? W * 0.5 : Math.min(W * 0.72, W - S * 0.5 - 60),
      cy: mob ? H * 0.29 : H * 0.5,
      s: S,
      yaw: 0,
      pit: 0,
      gap: 0.2,
      slab: 0,
      a: mob ? 0.28 : 1,
    };
    const solid: Camera = { ...flat, yaw: Math.PI / 4, pit: 0.62, slab: 1, a: 1 };
    switch (id) {
      case "top":
        // Phones have a two-row header, which the stack stays clear of.
        if (W <= 600) return ["stack", { ...solid, s: S * 0.74, gap: 0.15, cy: 130 + S * 0.4 }];
        // On a phone on its side, between the name and the language link.
        if (mob && H < 500) return ["stack", { ...solid, s: S * 0.8, gap: 0.15, cx: W * 0.4, cy: H * 0.285 }];
        return ["stack", { ...solid, s: mob ? S * 0.8 : S * 1.08, gap: 0.15, cy: mob ? H * 0.285 : H * 0.5 }];
      case "how":
        return ["stack", { ...solid, s: S * 0.84, pit: 0.5, gap: 0.25, cx: mob ? flat.cx : flat.cx - S * 0.06, cy: mob ? H * 0.27 : H * 0.5 }];
      case "kkapp":
        return ["kkapp", flat];
      case "thingteca":
      case "colchoncito":
      case "vivac":
        return ["cover", flat];
      case "maps":
        return ["world", { ...flat, s: S * 0.94, cy: mob ? H * 0.26 : H * 0.5, a: 1 }];
      case "career":
        return [year, { ...flat, cx: W * 0.5, cy: mob ? H * 0.27 : H * 0.2, s: mob ? W * 0.8 : Math.min(W * 0.5, H * 0.8), a: 1 }];
      case "stack":
        return ["</>", { ...flat, s: S * 0.86, cy: mob ? H * 0.26 : H * 0.5, a: 1 }];
      case "contact":
        return ["@", { ...flat, s: S * 0.8, cy: mob ? H * 0.27 : H * 0.42, a: 1 }];
    }
  }

  function go(snap = false) {
    if (!s.w) return;
    const [name, camera] = shot(scene);
    Object.assign(camTo, camera);
    if (name !== shape) {
      shape = name;
      const P = shapes.get(name);
      for (let i = 0; i < COUNT; i++) {
        // Spare dots park, invisible, on top of used ones.
        const spare = i >= P.length, p = P[spare ? (i * 7) % P.length : i];
        tgt[i] = [p[0], p[1], p[2], spare ? 0.6 : p[3], spare ? 0 : p[4]];
        if (p[5] >= 0) layer[i] = p[5];
        wait[i] = Math.random() * 22;
      }
    }
    if (snap || motion.still) settle();
    else ticker.kick();
  }

  /** Jumps to the end of any move in progress and draws it. */
  function settle() {
    Object.assign(cam, camTo);
    wait.fill(0);
    for (let i = 0; i < COUNT; i++) cur[i] = tgt[i].slice();
    labels = labelsTo;
    drawScene();
  }

  function step() {
    time++;
    for (const k of CAMERA_KEYS) cam[k] = lerp(cam[k], camTo[k], 0.075);
    labels = lerp(labels, labelsTo, 0.08);
    for (let i = 0; i < COUNT; i++) {
      if (wait[i] > 0) {
        wait[i]--;
        continue;
      }
      const c = cur[i], t = tgt[i];
      for (let k = 0; k < 5; k++) c[k] += (t[k] - c[k]) * 0.085;
    }
    flow.step(time);
  }

  const project = (x: number, y: number, z: number): [number, number] => {
    const c = Math.cos(yaw), n = Math.sin(yaw), Z = -x * n + z * c;
    return [cam.cx + (x * c + z * n) * cam.s, cam.cy + (Z * Math.sin(cam.pit) - y * Math.cos(cam.pit)) * cam.s];
  };

  function drawScene() {
    const flat = clamp(cam.slab, 0, 1);
    yaw = cam.yaw + flat * (Math.sin(time * 0.006) * 0.1 + (mx > -1e3 ? (mx / s.w - 0.5) * 0.18 : 0));
    clear(s);
    g.globalAlpha = cam.a;
    const unit = cam.s / 330;
    for (let l = 0; l < 5; l++) {
      const muted = lifted >= 0 && lifted !== l, dim = muted ? 0.35 : 1;
      const y = (l - 2) * cam.gap + (lifted === l ? 0.03 : 0);
      if (flat > 0.02) {
        const q = SLAB.map((p) => project(p[0], y, p[1]));
        const slab = (drop: number) => {
          g.beginPath();
          q.forEach((p, i) => (i ? g.lineTo(p[0], p[1] + drop) : g.moveTo(p[0], p[1] + drop)));
          g.closePath();
        };
        g.fillStyle = rgba(mixRgb(SLABS[l], [61, 87, 224], 0.45), flat * dim * 0.9);
        for (let o = cam.s * 0.022; o > 0; o -= 1.5) {
          slab(o);
          g.fill();
        }
        slab(0);
        g.fillStyle = rgba(SLABS[l], flat * (muted ? 0.55 : 0.96));
        g.fill();
        g.strokeStyle = rgba(BLUE, flat * 0.55 * dim);
        g.lineWidth = 1;
        g.stroke();
      }

      // Dots are grouped by brightness so each group is filled in one call.
      const groups: [number, number, number][][] = [[], [], [], []];
      for (let i = 0; i < COUNT; i++) {
        const c = cur[i];
        if (layer[i] !== l || c[4] < 0.03) continue;
        const p = project(c[0], c[1] + y * flat, c[2]);
        const dx = p[0] - mx, dy = p[1] - my, d = Math.hypot(dx, dy);
        if (d < 100 && d > 0.1) {
          const f = (1 - d / 100) * 16;
          p[0] += (dx / d) * f;
          p[1] += (dy / d) * f;
        }
        groups[Math.min(3, (c[4] * 4) | 0)].push([p[0], p[1], c[3] * 1.75 * unit]);
      }
      const color = mixRgb(BLUE, l === 4 ? [255, 255, 255] : l < 1 ? BLUE : INK, flat);
      groups.forEach((dots, k) => {
        if (!dots.length) return;
        g.fillStyle = rgba(color, ((k + 1) / 4) * (flat > 0.5 ? dim : 1));
        g.beginPath();
        for (const [x, py, r] of dots) {
          g.moveTo(x + r, py);
          g.arc(x, py, r, 0, TAU);
        }
        g.fill();
      });

      // Requests travelling between layers
      if (flat > 0.05 && l < 4 && !motion.reduced)
        for (let k = 0; k < 3; k++) {
          const u = (time * 0.007 + k / 3 + l * 0.13) % 1, e = HALF - 0.09;
          const p = project([e, -e, e][k], y + u * cam.gap, [e, e, -e][k]);
          g.fillStyle = rgba(BLUE, flat * Math.max(0, Math.sin(u * Math.PI)));
          g.beginPath();
          g.arc(p[0], p[1], 2.6 * unit, 0, TAU);
          g.fill();
        }
    }
    if (labels > 0.03 && !isNarrow()) {
      g.font = `500 14px ${fonts.mono}`;
      layerNames.forEach((name, l) => {
        const p = project(HALF - 0.02, (l - 2) * cam.gap, HALF - 0.02);
        g.fillStyle = rgba(INK, labels * (lifted >= 0 && lifted !== l ? 0.4 : 1));
        g.fillText(name, p[0] + 16, p[1] + 5);
      });
    }
    g.globalAlpha = 1;
  }

  const ticker = new Ticker(
    () => {
      step();
      drawScene();
      flow.draw();
      return true;
    },
    () => motion.live,
  );

  function resize() {
    const changed = fit(canvas, s);
    if (flow.resize() && !motion.reduced) {
      if (motion.paused) for (let i = 0; i < 90; i++) flow.step(i);
      flow.draw();
    }
    if (changed) go(true);
  }

  let lastY = scrollY;
  addEventListener(
    "scroll",
    () => {
      if (motion.live) flow.puff(Math.abs(scrollY - lastY) / 500);
      lastY = scrollY;
    },
    { passive: true, signal },
  );
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch" || !motion.live) return;
      mx = e.clientX;
      my = e.clientY;
    },
    { passive: true, signal },
  );
  document.documentElement.addEventListener("pointerleave", () => (mx = my = -1e4), { signal });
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

  Promise.all([document.fonts.load(`600 40px ${fonts.sans}`), document.fonts.load(`500 14px ${fonts.mono}`)])
    .then(() => {
      if (dead) return;
      shapes.forgetGlyphs();
      if (shapes.isGlyph(shape)) {
        shape = "";
        go(true);
      } else if (motion.still) drawScene();
    })
    .catch(() => {});

  return {
    setScene(next) {
      scene = next;
      canvas.dataset.scene = next.id;
      labelsTo = next.id === "how" ? 1 : 0;
      go();
    },
    highlight(l) {
      lifted = l;
      if (motion.still) drawScene();
    },
    stir(amount) {
      if (motion.live) flow.puff(amount);
    },
    locate: (x, y) => `${Math.round(x)}, ${Math.round(y)}`,
    pause() {
      motion.paused = true;
      ticker.stop();
      mx = my = -1e4;
      settle();
    },
    resume() {
      motion.paused = false;
      ticker.kick();
    },
    destroy() {
      dead = true;
      ticker.stop();
      ro.disconnect();
      ac.abort();
    },
  };
}
