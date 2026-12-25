import { fit, surface } from "../shared/canvas";
import { clamp, fbm, rgba, TAU } from "../shared/math";
import { Ticker, type Motion } from "../shared/ticker";
import { COLOR } from "./theme";

interface Particle {
  x: number;
  y: number;
  age: number;
  life: number;
}

/** Sparse particles with long fading trails: westerlies plus drifting clockwise cyclones. */
export class Wind {
  private readonly s;
  private readonly ticker: Ticker;
  private readonly particles: Particle[] = [];
  private readonly cyclones = [
    { x: 0.78, y: 0.3, r: 190, k: 1.5 },
    { x: 0.2, y: 0.75, r: 150, k: 1.2 },
    { x: 0.5, y: 0.1, r: 120, k: 1 },
  ];
  private pointer: { x: number; y: number } | null = null;
  private gust = 0;
  private t = 0;
  private alpha = 0.5;
  alphaTo = 0.5;

  constructor(
    private readonly cv: HTMLCanvasElement,
    private readonly motion: Motion,
    /** Places the wind must not cross. */
    private readonly blocked: (x: number, y: number) => boolean,
  ) {
    this.s = surface(cv);
    this.ticker = new Ticker(() => (this.frame(), true), () => motion.live);
    fit(cv, this.s);
    const count = this.s.w < 700 ? 70 : 150;
    for (let k = 0; k < count; k++) this.particles.push(this.spawn({ x: 0, y: 0, age: 0, life: 0 }, true));
    // Paused from the start: leave a still set of trails instead of an empty sky.
    if (motion.paused && !motion.reduced) this.prewarm();
  }

  resize() {
    if (fit(this.cv, this.s) && this.motion.paused && !this.motion.reduced) this.prewarm();
  }
  point(x: number, y: number) {
    this.pointer = { x, y };
  }
  puff(v: number, max = 2) {
    if (!this.motion.live) return;
    this.gust = Math.min(max, this.gust + v);
  }
  kick() {
    this.ticker.kick();
  }
  stop() {
    this.ticker.stop();
  }

  private prewarm() {
    for (let i = 0; i < 60; i++) this.frame();
  }

  private spawn(p: Particle, anyAge = false) {
    const { w, h } = this.s;
    if (Math.random() < 0.4) {
      const c = this.cyclones[Math.floor(Math.random() * this.cyclones.length)];
      const a = Math.random() * TAU, r = c.r * (0.3 + Math.random() * 1.8);
      p.x = c.x * w + Math.cos(a) * r;
      p.y = c.y * h + Math.sin(a) * r;
    } else {
      p.x = Math.random() * w;
      p.y = Math.random() * h;
    }
    p.age = anyAge ? Math.floor(Math.random() * 100) : 0;
    p.life = 70 + Math.random() * 90;
    return p;
  }

  private field(x: number, y: number, t: number): [number, number] {
    const a = (fbm(x * 0.0016 + t, y * 0.0016 - t * 0.3, 3) - 0.5) * 2.4 - 0.1;
    const s = 0.9 + fbm(x * 0.003, y * 0.003 + t, 2) * 0.8;
    let vx = Math.cos(a) * s, vy = Math.sin(a) * s;
    for (const c of this.cyclones) {
      const dx = x - c.x * this.s.w, dy = y - c.y * this.s.h, d = Math.hypot(dx, dy) + 0.01;
      if (d > c.r * 4) continue;
      const f = c.k * (d < c.r ? d / c.r : Math.pow(c.r / d, 1.4));
      vx += (-dy / d) * f * 1.6 - (dx / d) * f * 0.35;
      vy += (dx / d) * f * 1.6 - (dy / d) * f * 0.35;
    }
    return [vx, vy];
  }

  private frame() {
    const { g, w: W, h: H, dpr } = this.s, t = ++this.t * 0.0012;
    this.gust *= 0.97;
    this.alpha += (this.alphaTo - this.alpha) * 0.05;
    this.cyclones.forEach((c, i) => {
      c.x += 0.00012 * (1 + i * 0.3);
      c.y += Math.sin(this.t * 0.002 + i) * 0.00006;
      if (c.x > 1.15) {
        c.x = -0.15;
        c.y = 0.15 + Math.random() * 0.7;
      }
    });
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // The fade touches every pixel, so it runs every other frame at twice the strength.
    if (this.t % 2 === 0) {
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = "rgba(0,0,0,.865)";
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "source-over";
    }
    g.strokeStyle = rgba(COLOR.ink, clamp(this.alpha + this.gust * 0.2, 0, 0.9));
    g.lineWidth = 0.8;
    g.beginPath();
    const speed = 1.3 + this.gust * 2.6;
    for (const p of this.particles) {
      let [vx, vy] = this.field(p.x, p.y, t);
      vx *= speed;
      vy *= speed;
      if (this.pointer) {
        const dx = p.x - this.pointer.x, dy = p.y - this.pointer.y, d = Math.hypot(dx, dy);
        if (d < 130 && d > 1) {
          const f = (1 - d / 130) * 2.5;
          vx += (dx / d) * f;
          vy += (dy / d) * f;
        }
      }
      const nx = p.x + vx, ny = p.y + vy;
      if (++p.age > p.life || nx < -20 || ny < -20 || nx > W + 20 || ny > H + 20 || this.blocked(nx, ny)) {
        this.spawn(p);
        continue;
      }
      g.moveTo(p.x, p.y);
      g.lineTo(nx, ny);
      p.x = nx;
      p.y = ny;
    }
    g.stroke();
  }
}
